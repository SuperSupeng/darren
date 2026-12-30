'use client';

import { useEffect, useRef, useState } from 'react';
import { Link } from '@/i18n/navigation';
import { useStudioSettings } from '@/components/spatial/StudioSettings';
import { getCopy, zones, type Zone, type Quality } from './config';
import { ACTIVITY_FOR_ZONE, INITIAL_VISIT, activityLabel, type VisitState } from './activities';
import { JOURNAL_SPREADS } from './journal';
import type { ExploreMode, StudioApi, StudioOptions } from './scene/createStudio';
import type { MoveDirection } from './scene/FirstPerson';
import './cloud-studio.css';
import './sky-studio.css';
import Signature from '../spatial/Signature';

function Mark() {
  return <svg viewBox="0 0 40 40" width="34" height="34" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true"><path d="M4 28 20 8l16 20H4Zm5-6h22M14 16h12M10 28v6m20-6v6M6 34h28" /><circle cx="20" cy="25" r="4" /></svg>;
}

function SceneIcon({ name }: { name: Zone | 'settings' | 'reset' }) {
  const paths = {
    overview: <><path d="m3 10 7-6 7 6v7H3Z"/><path d="M8 17v-5h4v5"/></>,
    agents: <><circle cx="10" cy="10" r="2"/><circle cx="4" cy="4" r="1.5"/><circle cx="16" cy="5" r="1.5"/><circle cx="5" cy="16" r="1.5"/><circle cx="16" cy="16" r="1.5"/><path d="m5 5 3.5 3.5m3-1L15 6m-3.5 5.5L15 15M8.5 12l-2 3"/></>,
    products: <><path d="m10 2 7 4v8l-7 4-7-4V6Z"/><path d="m3 6 7 4 7-4m-7 4v8"/></>,
    library: <><path d="M10 5C7 3 4 3 2 4v12c3-1 5-1 8 1 3-2 5-2 8-1V4c-2-1-5-1-8 1Zm0 0v12"/></>,
    community: <><circle cx="10" cy="6" r="2.5"/><path d="M5 17v-2a5 5 0 0 1 10 0v2M4 5a2 2 0 0 0 0 4m12-4a2 2 0 0 1 0 4M2 16v-2a3 3 0 0 1 2-3m14 5v-2a3 3 0 0 0-2-3"/></>,
    terrace: <><path d="M4 15C0 7 6 3 17 3c0 10-5 15-13 12Zm0 0 9-8m-9 8-2 3"/></>,
    settings: <><path d="M3 5h14M3 10h14M3 15h14"/><path d="M7 3v4m7 1v4m-8 1v4" strokeWidth="2.5"/></>,
    reset: <><path d="M4 7a7 7 0 1 1-1 6M4 3v4h4"/></>,
  };
  return <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

export default function Courtyard({ locale, onRoom }: { locale: string; onRoom: (zone: Zone) => void }) {
  const zh = locale === 'zh', copy = getCopy(zh);
  const { lighting, setLighting, still, setStill } = useStudioSettings();
  const [quality, setQuality] = useState<Quality>('auto');
  const [roofOverride, setRoof] = useState<boolean | null>(null);
  const [mode, setMode] = useState<ExploreMode>('orbit');
  const [selected, setSelected] = useState<Zone>('overview');
  const roof = selected === 'overview' && (roofOverride ?? true);
  const [hovered, setHovered] = useState<Zone | null>(null);
  const [visit, setVisit] = useState<VisitState>(INITIAL_VISIT);
  const [progress, setProgress] = useState(0);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const host = useRef<HTMLDivElement>(null), api = useRef<StudioApi | null>(null);
  const latest = useRef<StudioOptions>({ night: lighting === 'evening', paused: still, quality, roof, mode });
  const ready = progress === 100 && !failed;
  const detail = selected === 'overview' ? null : copy.details[selected];
  const detailActivity = ACTIVITY_FOR_ZONE[selected];
  const journal = JOURNAL_SPREADS[visit.page] ?? JOURNAL_SPREADS[0];
  const visitMessage = visit.active === 'tea'
    ? zh ? visit.tea === 'pouring' ? '水落杯中，稍等片刻。' : visit.tea === 'served' ? '茶已沏好，慢慢坐一会儿。' : '给自己沏一杯茶。' : visit.tea === 'pouring' ? 'A little patience while the tea pours.' : visit.tea === 'served' ? 'Tea is ready. Stay a while.' : 'Pour yourself a cup of tea.'
    : visit.active === 'book' ? `${zh ? '手记' : 'Journal'} ${visit.page + 1} / 3 · ${journal.title[zh ? 'zh' : 'en']}`
    : visit.active === 'model' ? zh ? visit.exploded ? '屋顶已抬起，看看梁柱如何相接。' : '抬起屋顶，看看里面的结构。' : visit.exploded ? 'Roof lifted. Explore the timber frame.' : 'Lift the roof to look inside.' : '';

  useEffect(() => {
    latest.current = { night: lighting === 'evening', paused: still, quality, roof, mode };
    api.current?.configure(latest.current);
  }, [lighting, still, quality, roof, mode]);

  useEffect(() => {
    const controller = new AbortController();
    const mount = host.current;
    if (!mount) return;
    const timeout = window.setTimeout(() => { if (!controller.signal.aborted) { setFailed(true); controller.abort(); } }, 45000);
    void (async () => {
      try {
        const { createStudio } = await import('./scene/createStudio');
        if (controller.signal.aborted) return;
        setProgress(8);
        const instance = await createStudio(mount, latest.current, {
          progress: value => { if (!controller.signal.aborted) setProgress(value); },
          select: setSelected,
          hover: setHovered,
          visit: setVisit,
          fail: () => setFailed(true),
        }, controller.signal);
        if (controller.signal.aborted) { instance.dispose(); return; }
        api.current = instance; instance.configure(latest.current); window.clearTimeout(timeout);
      } catch (error) {
        if (!controller.signal.aborted) { console.error('Unable to initialize the procedural studio', error); setFailed(true); }
        window.clearTimeout(timeout);
      }
    })();
    return () => { window.clearTimeout(timeout); controller.abort(); api.current?.dispose(); api.current = null; };
  }, [attempt, locale]);

  function focus(zone: Zone) { setSelected(zone); api.current?.focus(zone); }
  function switchMode(next: ExploreMode) {
    if (next === mode) return focus('overview');
    setMode(next);
    setSelected('overview');
    setHovered(null);
  }
  const href = (path: string) => lighting === 'evening' ? `${path.split('#')[0]}?light=evening${path.includes('#') ? `#${path.split('#')[1]}` : ''}` : path;
  const loadingLabel = progress < 18 ? zh ? '正在打开工作室' : 'Opening the studio' : progress < 49 ? zh ? '正在构建山景与建筑' : 'Shaping the landscape' : progress < 82 ? zh ? '正在布置工作室' : 'Arranging the studio' : zh ? '正在准备光照与画面' : 'Preparing the light';

  return <main id="main-content" tabIndex={-1} className="cloud-studio" data-night={lighting === 'evening'} data-mode={mode} data-focused={selected !== 'overview'} data-activity={visit.active ?? 'none'} onKeyDown={event => { if (event.key === 'Escape') { if (visit.active) { event.preventDefault(); event.stopPropagation(); api.current?.endActivity(); } else focus('overview'); } }}>
    <div className="cloud-horizon" aria-hidden="true" />
    <div className="cloud-viewport" ref={host} lang={locale} data-scene-status={failed ? 'failed' : ready ? 'ready' : 'loading'} />
    <div className="cloud-vignette" aria-hidden="true" />
    <header className="cloud-header">
      <Link href={href('/')} className="cloud-brand" aria-label={zh ? '返回 Darren 首页' : 'Back to Darren’s home'}><Signature /></Link>
      <div className="cloud-header-actions">
        <div className="cloud-mode-switch" role="group" aria-label={zh ? '探索模式' : 'Explore mode'}>
          <button type="button" aria-pressed={mode === 'orbit'} onClick={() => switchMode('orbit')} disabled={!ready}>{zh ? '全景模式' : 'Overview'}</button>
          <button type="button" aria-pressed={mode === 'walk'} onClick={() => switchMode('walk')} disabled={!ready}>{zh ? '漫游模式' : 'Walk inside'}</button>
        </div>
        <Link href={href('/studio#courtyard')} locale={zh ? 'en' : 'zh'} hrefLang={zh ? 'en' : 'zh'}>{zh ? 'EN' : '中文'}</Link>
        <span className="cloud-header-divider" />
        <button type="button" className="cloud-light-toggle" onClick={() => setLighting(lighting === 'day' ? 'evening' : 'day')} aria-label={zh ? '切换昼夜' : 'Switch day and night'} aria-pressed={lighting === 'evening'}>
          <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">{lighting === 'day' ? <><circle cx="10" cy="10" r="3.5"/><path d="M10 1v2m0 14v2M1 10h2m14 0h2M3.6 3.6 5 5m10 10 1.4 1.4M3.6 16.4 5 15M15 5l1.4-1.4"/></> : <path d="M16.7 12.2A7 7 0 0 1 7.8 3.3a7 7 0 1 0 8.9 8.9Z" />}</svg>
          <span>{zh ? lighting === 'day' ? '日光' : '暮色' : lighting === 'day' ? 'Daylight' : 'Dusk'}</span>
        </button>
        <button className="cloud-home" onClick={() => onRoom('overview')}>{zh ? '回到书桌' : 'Back to desk'}</button>
      </div>
    </header>

    <section className="cloud-intro" aria-label={zh ? '工作室介绍' : 'About this studio'}>
      <p className="cloud-eyebrow">{zh ? 'THE COURTYARD' : 'DARREN SU'}</p>
      <h1>{zh ? <>山间<span>小院<span className="cloud-title-dot">。</span></span></> : <>The{' '}<span>Courtyard.</span></>}</h1>
      <p className="cloud-intro-copy">{zh ? '沿着池边走一圈，或选个地方坐坐。' : 'Wander around the pond, or pick a place to start.'}</p>
      <div className="courtyard-stops" aria-label={zh ? '直达体验' : 'Quick visits'} role="group">
        {(['tea','book','model'] as const).map((id,i)=><button key={id} disabled={!ready || visit.busy}
          onClick={()=>api.current?.startActivity(id)}>{zh ? ['沏茶','翻手记','拆木屋'][i] : ['Tea','Journal','Model'][i]}</button>)}
      </div>
      <button type="button" className="cloud-enter-home" disabled={!ready} onClick={() => switchMode('walk')}>{zh ? '走进小院' : 'Enter the courtyard'}</button>
    </section>

    {mode === 'walk' && ready && !visit.active && <>
      <div className="cloud-walk-welcome"><p>{zh ? '欢迎来我家。' : 'Make yourself at home.'}</p><span>{zh ? '去茶亭沏茶，去书房翻手记，或把玩作品室的模型。' : 'Pour tea on the terrace, turn a page in the study, or explore the model.'}</span></div>
      <div className={`cloud-crosshair${hovered || visit.nearby ? ' is-active' : ''}`} aria-hidden="true" />
      {(visit.nearby || (hovered && !detail)) && <button type="button" className="cloud-interact" onClick={() => api.current?.interact()}><span aria-hidden="true">E</span>{visit.nearby ? activityLabel(visit.nearby, zh) : `${zh ? '看看' : 'Explore'} · ${copy.labels[hovered!]}`}</button>}
      <div className="cloud-walk-pad" role="group" aria-label={zh ? '移动方向' : 'Walk controls'}>
        {(['forward', 'left', 'back', 'right'] as MoveDirection[]).map(direction => <button key={direction} type="button" className={`cloud-walk-${direction}`} aria-label={zh ? { forward: '向前走', back: '向后走', left: '向左走', right: '向右走' }[direction] : `Walk ${direction}`} onPointerDown={event => { event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId); api.current?.move(direction, true); }} onPointerUp={() => api.current?.move(direction, false)} onPointerCancel={() => api.current?.move(direction, false)} onLostPointerCapture={() => api.current?.move(direction, false)} onKeyDown={event => { if (event.key === ' ' || event.key === 'Enter') { event.preventDefault(); api.current?.move(direction, true); } }} onKeyUp={() => api.current?.move(direction, false)} onBlur={() => api.current?.move(direction, false)}><span className="cloud-key-letter">{ { forward: 'W', left: 'A', back: 'S', right: 'D' }[direction] }</span><svg className="cloud-key-arrow" viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="m5 12 5-5 5 5"/></svg></button>)}
      </div>
    </>}

    {!ready && <div className="cloud-loading" role="status" aria-live="polite">
      <Mark />
      {failed ? <><p>{zh ? '暂时无法打开 3D 小院' : 'The courtyard could not open'}</p><span>{zh ? '也可以回到书桌，继续浏览作品。' : 'You can still explore the projects at the desk.'}</span><button type="button" onClick={() => { setFailed(false); setProgress(0); setSelected('overview'); setVisit(INITIAL_VISIT); setAttempt(value => value + 1); }}>{zh ? '重新打开' : 'Try again'}</button><button type="button" onClick={()=>onRoom('overview')}>{zh ? '返回全景书桌' : 'Return to the desk'}</button></> : <><p>{loadingLabel}<span>{progress}%</span></p><progress aria-label={zh ? '场景加载进度' : 'Scene loading progress'} value={progress} max={100} /><span>{zh ? '可以随时回到书桌。' : 'You can return to the desk at any time.'}</span></>}
    </div>}

    {detail && ready && !visit.active && <aside className="cloud-detail" aria-labelledby="cloud-detail-title">
      <button className="cloud-detail-close" type="button" onClick={() => focus('overview')} aria-label={mode === 'walk' ? zh ? '关闭介绍' : 'Close details' : zh ? '关闭介绍并返回全景' : 'Close and return to overview'}>×</button>
      <p className="cloud-eyebrow">{copy.labels[selected]}</p><h2 id="cloud-detail-title">{detail.title}</h2><p>{detail.body}</p>
      {mode === 'orbit' && detailActivity && <button type="button" className="cloud-detail-activity" disabled={visit.busy} onClick={() => api.current?.startActivity(detailActivity)}>{activityLabel(detailActivity, zh)}<span aria-hidden="true">↗</span></button>}
      <button className="cloud-detail-link" onClick={() => onRoom(selected)}>{detail.action}</button>
      {selected === 'library' && <Link className="cloud-detail-secondary" href={href('/podcast')}>{zh ? '订阅《重新组织》' : 'Follow Re:Organize'}</Link>}
    </aside>}

    {visit.active && ready && <section className="cloud-activity-bar" aria-labelledby="cloud-activity-title">
      <div className="cloud-activity-copy">
        <h2 id="cloud-activity-title">{activityLabel(visit.active, zh)}</h2>
        <p role="status" aria-live="polite" aria-atomic="true">{visitMessage}</p>
      </div>
      {visit.active === 'book' && <div className="cloud-journal-excerpt" aria-label={zh ? '当前手记内容' : 'Current journal text'}>{journal.lines[zh ? 'zh' : 'en'].map(line => <p key={line}>{line}</p>)}</div>}
      <div className="cloud-activity-actions" role="group" aria-label={zh ? '物件操作' : 'Object controls'} aria-busy={visit.busy}>
        {visit.active === 'tea' && <button type="button" className="cloud-activity-primary" disabled={visit.busy} onClick={() => api.current?.activityCommand('primary')}><kbd aria-hidden="true">E</kbd>{zh ? visit.tea === 'pouring' ? '正在倒茶' : visit.tea === 'served' ? '再沏一杯' : '倒茶' : visit.tea === 'pouring' ? 'Pouring tea' : visit.tea === 'served' ? 'Pour another cup' : 'Pour tea'}</button>}
        {visit.active === 'book' && <>
          <button type="button" disabled={visit.busy} onClick={() => api.current?.activityCommand('previous')} aria-label={zh ? '上一页' : 'Previous page'}>←</button>
          <span className="cloud-page-number" aria-label={zh ? `第 ${visit.page + 1} 页，共 3 页` : `Page ${visit.page + 1} of 3`}>{String(visit.page + 1).padStart(2, '0')} <i>/ 03</i></span>
          <button type="button" disabled={visit.busy} onClick={() => api.current?.activityCommand('next')} aria-label={zh ? '下一页' : 'Next page'}>→</button>
          <Link className="cloud-activity-reading" href={href(journal.href)}>{zh ? '继续读' : 'Read more'}<span aria-hidden="true">↗</span></Link>
        </>}
        {visit.active === 'model' && <>
          <button type="button" className="cloud-activity-primary" disabled={visit.busy} aria-pressed={visit.exploded} onClick={() => api.current?.activityCommand('primary')}>{zh ? visit.exploded ? '合拢屋顶' : '展开模型' : visit.exploded ? 'Close roof' : 'Lift roof'}</button>
          <button type="button" disabled={visit.busy} onClick={() => api.current?.activityCommand('previous')} aria-label={zh ? '向左转动模型' : 'Turn model left'}>↶</button>
          <button type="button" disabled={visit.busy} onClick={() => api.current?.activityCommand('next')} aria-label={zh ? '向右转动模型' : 'Turn model right'}>↷</button>
          <button type="button" disabled={visit.busy} className="cloud-activity-reset" onClick={() => api.current?.activityCommand('reset')} aria-label={zh ? '复位模型' : 'Reset model'}><SceneIcon name="reset" /></button>
        </>}
      </div>
      <button type="button" className="cloud-activity-exit" onClick={() => api.current?.endActivity()}><span>{zh ? visit.active === 'tea' ? '起身离开' : visit.active === 'book' ? '放回手记' : '结束把玩' : visit.active === 'tea' ? 'Leave the seat' : visit.active === 'book' ? 'Put the journal back' : 'Leave the model'}</span><kbd aria-hidden="true">Esc</kbd></button>
      <span className="cloud-activity-hint">{zh ? '拖动细看 · 滚轮调节视角' : 'Drag to look closer · Scroll to adjust the view'}</span>
    </section>}

    <details className="cloud-settings" hidden={!!visit.active}><summary aria-label={zh ? '场景设置' : 'Scene settings'}><SceneIcon name="settings"/><span>{zh ? '设置' : 'Settings'}</span></summary><div className="cloud-utility" aria-label={zh ? '场景设置' : 'Scene settings'}>
      {mode === 'orbit' ? <button type="button" onClick={() => {
        if (selected !== 'overview') focus('overview');
        setRoof(!roof);
      }} aria-pressed={roof} disabled={!ready}>{zh ? roof ? '打开屋顶' : '合上屋顶' : roof ? 'Open roof' : 'Close roof'}</button> : <button type="button" onClick={() => { api.current?.entrance(); setSelected('overview'); }}>{zh ? '回到门口' : 'Back to the door'}</button>}
      <button type="button" onClick={() => setStill(!still)} aria-pressed={still}>{zh ? still ? '继续动态' : '暂停动态' : still ? 'Resume motion' : 'Pause motion'}</button>
      <label className="cloud-quality"><span className="cloud-sr-only">{zh ? '画质' : 'Quality'}</span><select value={quality} onChange={event => setQuality(event.target.value as Quality)} aria-label={zh ? '画质' : 'Quality'}><option value="auto">{zh ? '自动画质' : 'Auto quality'}</option><option value="low">{zh ? '流畅画质' : 'Low quality'}</option><option value="high">{zh ? '精细画质' : 'High quality'}</option></select><span aria-hidden="true">⌄</span></label>
    </div></details>

    <footer className="cloud-footer" hidden={!!visit.active}>
      <nav className="cloud-dock" aria-label={zh ? '探索工作室' : 'Explore the studio'} hidden={mode === 'walk'}>
        {zones.map(zone => <button type="button" key={zone} onClick={() => focus(zone)} disabled={!ready} aria-pressed={zone === selected}><SceneIcon name={zone}/>{copy.labels[zone]}</button>)}
      </nav>
      <div className="cloud-footer-row">
        <p className="cloud-caption">DARREN’S PERSONAL WORLD <span>·</span> {zh ? '保持好奇，持续创造' : 'STAY CURIOUS. KEEP MAKING.'}</p>
        <p className="cloud-help" role="status"><span className="cloud-help-desktop">{mode === 'walk' ? zh ? 'WASD / 方向键移动 · 拖动环顾 · 靠近后按 E 探索' : 'WASD / arrows to walk · Drag to look · E to explore' : hovered ? `${zh ? '探索' : 'Explore'} · ${copy.labels[hovered]}` : zh ? '拖动旋转 · 滚轮缩放 · 点击物件探索' : 'Drag to orbit · Scroll to zoom · Select an object'}</span><span className="cloud-help-touch">{mode === 'walk' ? zh ? '方向键行走 · 滑动环顾 · 点按探索' : 'Arrows to walk · Swipe to look' : zh ? '拖动环顾 · 双指缩放 · 点按探索' : 'Drag to orbit · Pinch to zoom'}</span></p>
        <div className="cloud-camera-buttons"><button type="button" disabled={!ready} aria-label={zh ? '缩小' : 'Zoom out'} onClick={() => api.current?.zoom(1.18)}>−</button><button type="button" disabled={!ready} aria-label={zh ? '复位视角' : 'Reset view'} onClick={() => { api.current?.entrance(); setSelected('overview'); }}><SceneIcon name="reset"/></button><button type="button" disabled={!ready} aria-label={zh ? '放大' : 'Zoom in'} onClick={() => api.current?.zoom(1 / 1.18)}>+</button></div>
      </div>
    </footer>
    <noscript><div className="cloud-no-script">{zh ? '开启 JavaScript 即可探索 3D 场景。你也可以直接浏览：' : 'Enable JavaScript to explore, or browse:'} <a href={`/${locale}/projects`}>{zh ? '项目' : 'Projects'}</a> · <a href={`/${locale}/blog`}>{zh ? '文章' : 'Writing'}</a> · <a href={`/${locale}/about`}>{zh ? '关于我' : 'About'}</a></div><style>{'.cloud-loading,.cloud-dock,.cloud-settings,.cloud-camera-buttons,.cloud-light-toggle,.cloud-mode-switch,.cloud-enter-home{display:none!important}'}</style></noscript>
  </main>;
}
