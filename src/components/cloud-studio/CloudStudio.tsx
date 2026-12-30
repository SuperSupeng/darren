'use client';

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from 'react';
import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import { createEmailHref } from '@/lib/contact';
import { contactEmail } from '@/lib/site-config';
import Signature from '../spatial/Signature';
import { useStudioSettings } from '../spatial/StudioSettings';
import dynamic from 'next/dynamic';
import TownAlbum, { type TownCard } from './TownAlbum';
import type { StudioContent } from '../studio/types';
import Pavilion from './Pavilion';
import VirtualDesk from './VirtualDesk';
import { deskCopy, division, draftLetter, readView, stations, topics, type Station, type Topic, type View } from './workbench';
import './atelier.css';

const Courtyard = dynamic(() => import('./Courtyard'), {
  loading: () => <div role="status" className="atelier-loading">···</div>,
});

// Coordinates in the uncropped still. Markers travel with the objects, including on touch screens.
const points: Record<Station, [number, number]> = {
  towns: [57.7, 71.6], library: [21.4, 58], agents: [32, 55], products: [59, 55], community: [94.3, 31.5], terrace: [77.7, 60],
};
const symbols = {
  towns: 'M2 11 22 3l-7 18-4-7-9-3ZM11 14 22 3',
  agents: 'M4 5h16v12H4zM2 20h20M8 9l3 2-3 2m5 0h3',
  products: 'M2 11Q8 10 12 4q4 6 10 7H2zm3 2v6m5-6v6m4-6v6m5-6v6M3 20h18',
  library: 'M12 6C9 4 6 4 2 5v14q5-1 10 1 5-2 10-1V5q-5-1-10 1v14',
  community: 'M2 6l6-3 8 3 6-3v15l-6 3-8-3-6 3zm6-3v15m8-12v15',
  terrace: 'M2 5h20v14H2zM2 5l10 8L22 5',
  day: 'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
  night: 'M20 16A9 9 0 0 1 8 4a9 9 0 1 0 12 12z',
  play: 'M7 5v14l12-7z', pause: 'M9 5v14m6-14v14', close: 'M6 6l12 12M6 18 18 6',
  cube: 'M12 2 2.8 7v10l9.2 5 9.2-5V7ZM3 7l9 5 9-5m-9 5v10',
};
function Icon({ name }: { name: keyof typeof symbols }) {
  return <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={symbols[name]} /></svg>;
}
function subscribe(callback: () => void) {
  window.addEventListener('hashchange', callback);
  window.addEventListener('popstate', callback);
  return () => { window.removeEventListener('hashchange', callback); window.removeEventListener('popstate', callback); };
}
const getView = () => readView(window.location.hash);
const getSpatial = () => new URLSearchParams(window.location.search).get('view') === '3d';
function switchDesk(spatial: boolean) {
  const url = new URL(window.location.href);
  if (spatial) url.searchParams.set('view', '3d');
  else url.searchParams.delete('view');
  url.hash = '';
  window.history.pushState(null, '', url);
  window.dispatchEvent(new Event('hashchange'));
}
const startView = (): View => 'desk';
function go(view: View) {
  const from = getView();
  if (view === 'desk' || (from !== 'desk' && from !== 'courtyard' && view !== 'courtyard')) {
    const url = new URL(window.location.href);
    url.hash = view === 'desk' ? '' : view;
    window.history.replaceState(window.history.state, '', url);
    window.dispatchEvent(new Event('hashchange'));
  } else window.location.hash = view;
}

function Air() {
  return <div aria-hidden="true" className="atelier-air">
    {Array.from({ length: 30 }, (_, i) => <i key={i} style={{ left: (i * 31.3) % 92 + 4 + '%', top: 19 + (i * 17.7) % 68 + '%', animationDelay: -i * 1.71 + 's', animationDuration: 7 + i % 7 + 's' }} />)}
    <svg viewBox="0 0 80 120" fill="none" stroke="#fffce6" strokeWidth="4">
      <path d="M37 120Q60 95 31 70T40 5"/><path d="M36 120Q22 87 43 59T31 4"/>
    </svg>
  </div>;
}

function CopyText({ zh, text, mail = false }: { zh: boolean; text: string; mail?: boolean }) {
  const [result, setResult] = useState<{ text: string; ok: boolean }>();
  const current = result?.text === text ? result : null;
  return <>
    <div className="atelier-address">
      {mail && <span>{contactEmail}</span>}
      <button aria-live="polite" onClick={async () => {
        try { await navigator.clipboard.writeText(text); setResult({ text, ok: true }); }
        catch { setResult({ text, ok: false }); }
      }}>{current?.ok ? zh ? '已复制' : 'Copied' : mail ? zh ? '复制邮件' : 'Copy draft' : zh ? '复制任务说明' : 'Copy brief'}</button>
    </div>
    {current && !current.ok && <textarea aria-label={zh ? '手动复制' : 'Copy manually'} readOnly onFocus={e => e.target.select()} value={text}/>}
  </>;
}

function Title({ zh }: { zh: boolean }) {
  return <div className="atelier-title">
    <p>{zh ? 'The Mountain Studio' : 'Darren Su'}</p>
    <h1>{zh ? '云间造物所' : 'Mountain Studio'}</h1>
    <span className="atelier-summary">{zh ? '点一下纸飞机，去逛三座像素小镇。' : 'Take the paper plane to three pixel towns.'}</span>
  </div>;
}

export default function CloudStudio({ locale, content, podcast, towns }: { locale: string; towns: TownCard[]; content: StudioContent; podcast: {subtitle: string; url: string} }) {
  const zh = locale === 'zh';
  const { lighting, setLighting, still, setStill } = useStudioSettings();
  const night = lighting === 'evening';
  const view = useSyncExternalStore(subscribe, getView, startView);
  const spatial = useSyncExternalStore(subscribe, getSpatial, () => false);
  const touring = view === 'courtyard';
  const station = view === 'desk' || touring ? null : view;
  const dialog = useRef<HTMLDialogElement>(null);
  const panorama = useRef<HTMLDivElement>(null);
  const [lift, setLift] = useState(0);
  const [scenario, setScenario] = useState(0);
  const [plans, setPlans] = useState(() => [0, 1, 2].map(() => [true, false, false, false]));
  const [topic, setTopic] = useState<Topic>('other');
  const [notes, setNotes] = useState<Partial<Record<Topic, string>>>({});

  const { labels, cases, topics: prompts } = deskCopy(zh);
  const plan = division(zh, scenario, plans[scenario]);
  const letter = draftLetter(zh, topic, notes[topic] || '', topic === 'division' ? plan.summary : '');
  const href = (path: string) => path + (night ? '?light=evening' : '?light=day');
  const write = (next: Topic) => { setTopic(next); go('terrace'); };
  useEffect(() => {
    const container = panorama.current;
    if (!container || !station || spatial) return;
    const reduced = still || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    container.scrollTo({left: container.scrollWidth * points[station][0] / 100 - container.clientWidth/2, behavior: reduced ? 'instant' : 'smooth'});
  }, [station, spatial, still]);
  const [x,y] = station ? points[station] : [50,50];
  const photoStyle = { '--aim-x': Math.min(15, Math.max(-15, (x < 50 ? 32 : 68) - x)) + '%', '--aim-y': (50 - y) * .57 + '%' } as CSSProperties;

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (station) {
      if (!el.open) el.showModal();
      el.querySelector('button')?.focus({ preventScroll: true });
      el.scrollTop = 0;
    } else el.close();
  }, [station]);
  useEffect(() => {
    const el = panorama.current;
    if (!el) return;
    const center = () => {
      const selected = readView(location.hash);
      const aim = selected === 'desk' || selected === 'courtyard' ? .583 : points[selected][0] / 100;
      el.scrollLeft = el.scrollWidth * aim - el.clientWidth / 2;
    };
    center();
    if (typeof ResizeObserver === 'undefined') return;
    const resize = new ResizeObserver(center);
    resize.observe(el);
    return () => resize.disconnect();
  }, [touring, spatial]);

  if (view === 'courtyard') return <Courtyard locale={locale} onRoom={zone => go(zone === 'overview' ? 'desk' : zone)} />;

  const model = content.build.find(item => item.id === 'guanmu');
  const compactLabels = zh ? ['分工', '木屋', '小镇', '手记', '现场', '写信'] : ['AI', 'Model', 'Towns', 'Notes', 'Visits', 'Write'];
  return <main className="atelier" id="main-content" tabIndex={-1} lang={locale} data-night={night} data-spatial={spatial} data-still={still} data-detail={station ?? ''}>
    <div className="atelier-pan" inert={spatial} ref={panorama}>
      <div className="atelier-scene" style={photoStyle}>
        <Image src="/images/summit/atelier.webp" alt="" fill unoptimized preload />
        {night && <Image className="atelier-night" src="/images/summit/atelier-night.webp" alt="" fill unoptimized loading="eager" />}
        <Air />
        {!spatial && stations.map(id => <button key={id} id={id} className="atelier-pin" data-object={id}
          style={{ left: points[id][0] + '%', top: points[id][1] + '%' }}
          aria-haspopup="dialog" onClick={() => go(id)}>
          <i aria-hidden="true"/><span>{labels[id]}</span>
        </button>)}
      </div>
    </div>
    {spatial && <VirtualDesk zh={zh} labels={labels} visit={go} leave={() => switchDesk(false)}
      still={still} night={night} station={station} lift={station === 'products' ? lift : 0} />}
    <header className="atelier-nav">
      <Link className="atelier-signature" href={href('/')} aria-label={zh ? '返回首页' : 'Home'}><Signature/><span>← {zh ? '首页' : 'Home'}</span></Link>
      <nav aria-label={zh ? '工作室设置' : 'Studio controls'}>
        <button className="desk-mode" onClick={() => switchDesk(!spatial)}><Icon name="cube"/>{spatial ? (zh ? '全景' : 'Photo') : (zh ? '3D 书桌' : '3D desk')}</button>
        <button id="courtyard" onClick={() => go('courtyard')}>{zh ? '3D 小院' : '3D tour'}</button>
        <button onClick={() => setLighting(night ? 'day' : 'evening')} aria-label={zh ? '切换昼夜' : 'Switch day and night'} aria-pressed={night}><Icon name={night ? 'night' : 'day'}/></button>
        <button onClick={() => setStill(!still)} aria-label={zh ? still ? '播放动画' : '暂停动画' : still ? 'Play motion' : 'Pause motion'}><Icon name={still ? 'play' : 'pause'}/></button>
        <Link href={href('/studio') + (spatial ? '&view=3d' : '')} locale={zh ? 'en' : 'zh'}>{zh ? 'EN' : '中文'}</Link>
      </nav>
    </header>
    {!spatial && <Title zh={zh} />}
    <nav className="atelier-map" aria-label={zh ? '书桌上的物件' : 'On the desk'}>
      <span>{spatial ? (zh ? '拖动环顾，点击物件' : 'Drag to explore · Tap an object') :
        (zh ? '左右滑动，看看桌上有什么' : 'Swipe to explore the desk')}</span>
      {stations.map((id,i) => <button key={id} onClick={() => go(id)} aria-haspopup="dialog"><Icon name={id}/>{compactLabels[i]}</button>)}
    </nav>
    <noscript><div className="atelier-fallback"><a href={`/${locale}/projects`}>{zh ? '项目与产品' : 'Projects'}</a> · <a href={`/${locale}/blog`}>{zh ? '文章' : 'Journal'}</a> · <a href={createEmailHref()}>{zh ? '给我写信' : 'Email me'}</a></div></noscript>
    <dialog className="atelier-card" ref={dialog} aria-labelledby="desk-heading" onCancel={event => { event.preventDefault(); go('desk'); }}
      onClick={event => {
        if (event.target !== event.currentTarget) return;
        const box = event.currentTarget.getBoundingClientRect();
        if (event.clientX > box.right || event.clientX < box.left || event.clientY < box.top || event.clientY > box.bottom) go('desk');
      }}>
      {station && <div className="atelier-page" key={station}>
        <div className="atelier-rubric">
          <button onClick={() => go('desk')} aria-label={zh ? '回到书桌' : 'Back to desk'}><Icon name="close"/></button>
          <Icon name={station}/>{labels[station]}
        </div>
        {station === 'agents' && <>
          <h2 id="desk-heading">{zh ? '这一步，交给谁？' : 'Who does what?'}</h2>
          <p>{zh ? '我曾让 31 个 Agent 每天跑 44 个定时任务，结果自己成了最忙的人。选一件事，试试怎么分工。' : 'I ran 44 automations with 31 agents. More decisions kept landing on my desk. What would you delegate?'}</p>
          <div className="atelier-options">{cases.map((item,i) => <button key={i} aria-pressed={scenario === i} onClick={() => setScenario(i)}>{item.title}</button>)}</div>
          {plan.tasks.map((task,i) => <div key={task} className="atelier-row" role="group" aria-label={task}>
            <span>{task}</span>
            {[false,true].map(ai => <button key={Number(ai)} aria-pressed={plans[scenario][i] === ai} onClick={() => setPlans(prev => prev.map((row,j) => j === scenario ? row.map((old,k) => k === i ? ai : old) : row))}>{ai ? 'AI' : zh ? '人' : 'You'}</button>)}
          </div>)}
          <div className="task-split" aria-hidden="true">
            {plans[scenario].map((ai,i)=><i key={i} data-ai={ai}/>)}
          </div>
          <p className="atelier-hint" aria-live="polite">{plan.advice}</p>
          <details className="atelier-brief">
            <summary>{zh ? '查看并复制这份任务说明' : 'View and copy your brief'}</summary>
            <pre>{plan.brief}</pre>
            <CopyText zh={zh} text={plan.brief}/>
          </details>
          <button className="atelier-action" onClick={() => write('division')}>{zh ? '带着这份分工聊聊' : 'Discuss this plan'} <span>→</span></button>
          <Link className="atelier-more" href={href('/blog/managing-31-ai-employees')}>{zh ? '读我的复盘，看看后来改了什么' : 'Read what I changed next'} ↗</Link>
        </>}
        {station === 'towns' && <TownAlbum zh={zh} towns={towns}/>}
        {station === 'products' && <>
          <h2 id="desk-heading">{zh ? '屋顶是怎么撑起来的？' : 'What holds up the roof?'}</h2>
          <Pavilion zh={zh} still={still} amount={lift} onAmount={setLift}/>
          <p>{zh ? '屋顶的重量沿着梁传给柱子。在「观木」里，你可以拆开山西大云院的弥陀殿，看看每一层怎么相接。' : 'Lift the roof to see how the beams rest on the posts. In Guanmu you can take apart a real example, the Amitabha Hall at Dayun Temple in Shanxi.'}</p>
          {model && <a className="atelier-action" href={model.href} target="_blank" rel="noopener noreferrer">{zh ? '打开观木，拆解弥陀殿' : 'Explore Guanmu'} <span>↗</span></a>}
          <h3>{zh ? '书桌上的其他作品' : 'Also on my desk'}</h3>
          <button className="atelier-entry" onClick={() => go('towns')}>{zh ? '坐纸飞机，去逛三座像素小镇' : 'Fly to three pixel towns'} →</button>
          {content.build.filter(item => item.id !== 'guanmu').map(item => <a key={item.id} className="atelier-entry" href={item.href} target="_blank" rel="noopener noreferrer"><span>{item.title}<small>{item.meta}</small></span>↗</a>)}
        </>}
        {station === 'library' && <>
          <h2 id="desk-heading">{zh ? '最近在想的事' : 'On my mind'}</h2>
          {content.notes.map(item => <Link key={item.id} className="atelier-entry" href={href(item.href)}><span>{item.title}<small>{item.meta}</small></span>↗</Link>)}
          <Link className="atelier-more" href={href('/blog')}>{zh ? '全部文章与播客' : 'All writing and podcasts'} →</Link>
          <h3>{zh ? '播客《重新组织》' : 'Re:Organize podcast'}</h3>
          <p>{podcast.subtitle}</p>
          <a className="atelier-action" href={podcast.url} target="_blank" rel="noopener noreferrer">{zh ? '在小宇宙订阅' : 'Follow on Xiaoyuzhou'} <span>↗</span></a>
          <button className="atelier-more" onClick={() => write('writing')}>{zh ? '推荐一个想聊的话题' : 'Suggest a conversation'} →</button>
        </>}
        {station === 'community' && <>
          <h2 id="desk-heading">{zh ? '从企业走访到产品体验会' : 'Company visits and product workshops'}</h2>
          {content.work.filter(item => ['superai-china','rumata-workshop'].includes(item.id)).map(item => {
            const trip = item.id === 'superai-china';
            return <article key={item.id}>
              <Link className="atelier-entry" href={href(item.href)}>
                <Image alt="" src={item.image} width={95} height={72}/>
                <span>{item.title}<small>{zh ? '看项目经过' : 'Read the story'} ↗</small></span>
              </Link>
              <p>{trip ? zh ? 'SuperAI 想了解中国 AI 社区。我陪团队走访杭州和上海，和高校、社区及 AI 公司面对面聊。' : 'I took SuperAI to universities, communities and AI companies in Hangzhou and Shanghai.' : zh ? 'Rumata 想知道开发者怎么用产品。我把开发者请到现场，边试边聊，把第一轮反馈交给创始人。' : 'For Rumata, I brought developers in to try the product and share feedback with the founder.'}</p>
              <button className="atelier-more" onClick={() => write(trip ? 'visit' : 'feedback')}>{trip ? zh ? '我想安排一次走访' : 'Plan a visit' : zh ? '我想办一场产品体验会' : 'Plan a product session'} →</button>
            </article>;
          })}
        </>}
        {station === 'terrace' && <>
          <h2 id="desk-heading">{zh ? '想聊点什么？' : 'What’s on your mind?'}</h2>
          <p>{zh ? '可以从你正在做的事写起。如果需要咨询或组织活动，我们再一起确认范围和费用。' : 'Write to me directly. For paid work, we’ll agree on scope and fees first.'}</p>
          <label>{zh ? '来信主题' : 'Subject'}
            <select value={topic} onChange={e => { setTopic(e.target.value as Topic); }}>{topics.map(id => <option key={id} value={id}>{prompts[id][0]}</option>)}</select>
          </label>
          {topic === 'division' && <button className="atelier-plan" onClick={() => go('agents')}>{plan.summary}<small>{zh ? '修改分工' : 'Edit plan'} ↗</small></button>}
          <label>{prompts[topic][1]}
            <textarea rows={4} maxLength={500} value={notes[topic] ?? ''} onChange={e => { setNotes({ ...notes, [topic]: e.target.value }); }} />
          </label>
          <a className="atelier-action" href={createEmailHref(letter.subject, letter.body)}>{zh ? '在邮箱里继续写' : 'Open email draft'} <span>↗</span></a>
          <CopyText zh={zh} mail text={[contactEmail, letter.subject, letter.body].join('\n\n')}/>
          <small>{zh ? '草稿只保留在当前页面，刷新后会清空。请在邮箱里确认发送。' : 'This draft stays on this page until you reload it. Review and send it in your email app.'}</small>
          <Link className="atelier-more" href={href(topic === 'visit' || topic === 'feedback' ? '/services' : '/consulting')}>{topic === 'visit' || topic === 'feedback' ? zh ? '了解活动与走访' : 'Workshops & visits' : zh ? '了解个人付费咨询' : 'About paid consultations'} ↗</Link>
        </>}
        <nav className="atelier-turn" aria-label={zh ? '继续探索书桌' : 'Continue exploring'}>
          {[-1,1].map(step => {
            const to = stations[(stations.indexOf(station) + step + stations.length) % stations.length];
            return <button key={step} onClick={()=>go(to)}>{step<0 && '← '}{labels[to]}{step>0 && ' →'}</button>;
          })}
        </nav>
      </div>}
    </dialog>
  </main>;
}
