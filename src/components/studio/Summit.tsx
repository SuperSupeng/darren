'use client';

import Image from 'next/image';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Link } from '@/i18n/navigation';
import { useStudioSettings } from '@/components/spatial/StudioSettings';
import HillLife from './HillLife';
import './summit.css';

const clock = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: 'Asia/Shanghai',
});

function HangzhouTime({ zh }: { zh: boolean }) {
  const [time, setTime] = useState('');
  useEffect(() => {
    const tick = () => setTime(clock.format(Date.now()));
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, []);
  return <div className="summit-location">
    <svg viewBox="0 0 24 24" width="17" height="17" stroke="currentColor" strokeWidth="1.6" fill="none" aria-hidden="true">
      <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/>
    </svg>
    {zh ? '中国 · 杭州' : 'Hangzhou, CN'}<time>{time}</time>
  </div>;
}

function LightControls({ zh }: { zh: boolean }) {
  const { lighting, setLighting, still, setStill } = useStudioSettings();
  const night = lighting === 'evening';
  const motionLabel = still ? (zh ? '开启动效' : 'Enable motion') : (zh ? '静态浏览' : 'Pause motion');
  return <div className="summit-controls">
    <button className="summit-motion" type="button" onClick={() => setStill(!still)} aria-label={motionLabel} title={motionLabel}>
      <svg viewBox="0 0 20 20" width="17" height="17" aria-hidden="true" fill="currentColor">
        {still ? <path d="M5 3.25 16 10 5 16.75Z"/> : <path d="M5 3.8h3v12.4H5zm7 0h3v12.4h-3Z"/>}
      </svg>
    </button>
    <div className="summit-light" role="group" aria-label={zh ? '昼夜' : 'Time of day'}>
      <button type="button" aria-pressed={!night} aria-label={zh ? '切换日光' : 'Use daylight theme'} onClick={() => setLighting('day')}>
        <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>
        </svg>
      </button>
      <button type="button" aria-pressed={night} aria-label={zh ? '切换暮色' : 'Use dusk theme'} onClick={() => setLighting('evening')}>
        <svg viewBox="0 0 24 24" width="19" height="19" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" fill="none" aria-hidden="true">
          <path d="M21 14a9.5 9.5 0 0 1-11-11A9.2 9.2 0 1 0 21 14Z" />
        </svg>
      </button>
    </div>
  </div>;
}

function Glider({ zh }: { zh: boolean }) {
  const [flying, fly] = useState(false);
  const { still } = useStudioSettings();
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const reset = () => fly(false);
    reduced.addEventListener('change', reset);
    return () => reduced.removeEventListener('change', reset);
  }, []);
  return <div className="glider" aria-hidden={still}>
    <svg className="glider-trail" viewBox="0 0 226 90" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="vapour"><stop stopColor="white" stopOpacity="0"/><stop offset="1" stopColor="white" stopOpacity=".93"/></linearGradient>
      </defs>
      <path d="M1 48C52 103 142 87 136 44C131 8 75 51 119 65Q150 76 222 14" stroke="url(#vapour)" strokeWidth="1.4" strokeLinecap="round" strokeDasharray="4 6"/>
    </svg>
    <button className="glider-flight" type="button" aria-label={zh ? '在空中转一圈' : 'Launch the paper plane'}
      data-flying={flying && !still} onClick={() => fly(true)}
      onAnimationEnd={event => { if (event.currentTarget === event.target) fly(false); }}>
      <span className="glider-roll" aria-hidden="true">
        <i className="fold fold-back"/><i className="fold fold-keel"/><i className="fold fold-front"/>
      </span>
    </button>
  </div>;
}

function Air() {
  return <div className="summit-air" aria-hidden="true">
    {[0, 1, 2, 3, 4].map(i => <span key={i} className="summit-swift" style={{
      left: `${i * 4.8}%`, '--rise': `${[3, -1, 1, -4, -3][i]}vw`, scale: [0.6, 1, .7, .45, .8][i],
      '--beat': `${1.3 + i * .19}s`,
    } as CSSProperties} />)}
    {Array.from({ length: 24 }, (_, i) => <i key={i} style={{
      left: `${(i * 31.6) % 100}%`, bottom: `${(i * 13) % 26}%`,
      animationDelay: `${-i * 1.27}s`, animationDuration: `${6 + (i % 7)}s`,
    }} />)}
  </div>;
}

export default function Summit({ locale }: { locale: string }) {
  const zh = locale === 'zh';
  const { lighting, still } = useStudioSettings();
  const night = lighting === 'evening';
  const stage = useRef<HTMLElement>(null);
  const [nightReady, setNightReady] = useState(false);

  useEffect(() => {
    const root = stage.current;
    if (!root || still) return;
    const query = window.matchMedia('(prefers-reduced-motion: no-preference) and (pointer: fine)');
    const reset = () => {
      root.style.removeProperty('--air-x');
      root.style.removeProperty('--air-y');
    };
    const move = (event: PointerEvent) => {
      if (!query.matches || event.pointerType !== 'mouse') return;
      const rect = root.getBoundingClientRect();
      root.style.setProperty('--air-x', `${(event.clientX / rect.width - .5) * 16}px`);
      root.style.setProperty('--air-y', `${((event.clientY - rect.top) / rect.height - .5) * 10}px`);
    };
    root.addEventListener('pointermove', move);
    root.addEventListener('pointerleave', reset);
    query.addEventListener('change', reset);
    return () => {
      root.removeEventListener('pointermove', move);
      root.removeEventListener('pointerleave', reset);
      query.removeEventListener('change', reset);
      reset();
    };
  }, [still]);

  return <div className="summit-sequence"><header ref={stage} className="studio-stage" data-night={night && nightReady}>
    <div className="summit-sky">
      <div className="summit-camera">
        <div className="summit-frame">
          <Image className="summit-view" src="/images/summit/trail.webp" alt="" fill unoptimized fetchPriority="high" loading="eager" />
          {(night || nightReady) && <Image className="summit-view summit-dusk" src="/images/summit/starlight.webp" alt="" fill unoptimized onLoad={() => setNightReady(true)} loading="eager" />}
          <HillLife />
          <Air />
          <Link href={night ? '/studio?light=evening' : '/studio'} prefetch={false} className="summit-door"
            aria-label={zh ? '进入云间造物所，体验作品和人机分工' : 'Enter the Mountain Studio'}>
            <span className="summit-callout">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 2 3 7v10l9 5 9-5V7L12 2Zm0 10L3 7m9 5 9-5m-9 5v10"/>
              </svg>
              {zh ? '云间造物所' : 'Visit the studio'}
              <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M3 13 13 3M4 3h9v9"/></svg>
            </span>
            <span className="summit-pin" />
          </Link>
        </div>
      </div>
    </div>
    <span className="summit-meteor" aria-hidden="true" />
    <Glider key={String(still)} zh={zh} />
    <div className="summit-type">
      <h1>Darren <em>Su<svg className="summit-ink" viewBox="0 0 180 44" fill="none" aria-hidden="true">
        <path d="M3 38C37 16 113 9 148 17Q158 20 138 23L86 30" pathLength="1" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/>
        <path d="M161 1Q161 14 177 15Q161 17 160 34Q158 18 145 17Q159 14 161 1" fill="currentColor" />
      </svg></em>{' '}<span className="name-seal" lang="zh-CN">苏鹏</span></h1>
      <p>{zh ? '人与 AI，怎么一起工作？' : 'How people and AI work together'}</p>
      <div className="summit-actions">
        <a href="#profile">{zh ? '认识我' : 'About me'}<svg aria-hidden="true" viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.45"><path d="M3 10h14m-6-6 6 6-6 6"/></svg></a>
        <Link href={night ? '/projects?light=evening' : '/projects'}>{zh ? '我的项目' : 'My work'}<svg aria-hidden="true" viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.45"><path d="M4 16 16 4M5 4h11v11"/></svg></Link>
      </div>
    </div>
    <div className="summit-foot">
      <HangzhouTime zh={zh} />
      <a href="#profile" className="summit-scroll" aria-label={zh ? '向下探索' : 'Scroll to explore'}>
        <span>Scroll</span>
        <svg width="18" height="24" viewBox="0 0 18 24" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true"><path d="M9 1v20M3 15l6 6 6-6"/></svg>
      </a>
      <LightControls zh={zh} />
    </div>
    <noscript><style>{'.glider,.summit-controls,.summit-location time,.studio-scene-toggle{display:none!important}'}</style></noscript>
  </header></div>;
}
