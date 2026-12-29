'use client';

import { CloudBank, PortraitArt } from './PaperArt';
import { useEffect, useRef, useSyncExternalStore, type ReactNode } from 'react';
import { Link, useRouter } from '@/i18n/navigation';
import { getStudioDestination, getStudioLocation } from '@/lib/studio-location';
import Summit from './Summit';
import { useStudioSettings } from '@/components/spatial/StudioSettings';
import ProfileRoles from '@/components/ProfileRoles';
import { mountStudioScroll } from './studio-scroll';
import './studio.css';
import './studio-scroll.css';
import './field-notes.css';

function subscribeMotion(callback: () => void) {
  const query = window.matchMedia('(prefers-reduced-motion: reduce)');
  query.addEventListener('change', callback);
  return () => query.removeEventListener('change', callback);
}
const getMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function StudioExperience({ locale, intro, roles, children }: { locale: string; intro: string; roles: string[]; children: ReactNode }) {
  const zh = locale === 'zh';
  const router = useRouter();
  const { lighting, still } = useStudioSettings();
  const pageRef = useRef<HTMLElement>(null);
  const firstVisit = useRef(true);
  const reducedMotion = useSyncExternalStore(subscribeMotion, getMotion, () => true);
  const hrefFor = (href: string) => `${href}${lighting === 'evening' ? '?light=evening' : ''}`;

  useEffect(() => {
    const restore = () => {
      const { zone, lighting: previousLighting } = getStudioLocation(new URL(window.location.href));
      if (zone !== 'overview') router.replace(getStudioDestination(zone, previousLighting));
    };
    restore();
    window.addEventListener('hashchange', restore);
    return () => window.removeEventListener('hashchange', restore);
  }, [router]);

  useEffect(() => {
    if (still || reducedMotion || !pageRef.current) return;
    const unmount = mountStudioScroll(pageRef.current);
    const anchor = document.getElementById(location.hash.slice(1));
    const restore = requestAnimationFrame(() => {
      if (!firstVisit.current) return;
      firstVisit.current = false;
      if (!anchor || !pageRef.current?.contains(anchor) || !anchor.matches('.studio-profile, .studio-purpose-case')) return;
      if ((performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming)?.type === 'back_forward') return;
      // The pinned hero gains height on hydration. Align only the initial link,
      // after the layout has settled and before the reader starts scrolling.
      if (location.hash === '#' + anchor.id) anchor.scrollIntoView({ behavior: 'instant', block: 'start' });
    });
    return () => { cancelAnimationFrame(restore); unmount(); };
  }, [still, reducedMotion, locale]);

  return <main ref={pageRef} id="main-content" tabIndex={-1} className="studio-experience" data-lighting={lighting} lang={locale}>
    <Summit locale={locale} />
    <svg className="studio-flight" aria-hidden="true" fill="none">
      <defs>
        <path id="studio-route" className="flight-route" pathLength="1" />
        <mask id="flight-mask" maskUnits="userSpaceOnUse">
          <use href="#studio-route" stroke="white" strokeWidth="5" className="flight-mask-stroke" />
        </mask>
      </defs>
      <use href="#studio-route" mask="url(#flight-mask)" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeDasharray=".0007 .0014" opacity=".56"/>
      <g className="flight-paper">
        <path d="M-27 -22 38 0 -27 22 -15 0Z" fill="#2371c5"/>
        <path d="M-27 -22 38 0 -15 0Z" fill="#87c5fa"/>
        <path d="M-15 0 38 0 -12 7Z" fill="#f77535"/>
      </g>
    </svg>
    <section className="studio-profile" id="profile" aria-labelledby="intro-title">
      <CloudBank />
      <Link className="studio-portrait" href={hrefFor('/about')} aria-label={zh ? '关于 Darren' : 'About Darren'}>
        <PortraitArt />
      </Link>
      <div className="studio-bio">
        <p className="studio-chapter">01 &nbsp; / &nbsp; About</p>
        <h2 id="intro-title">{zh ? '你好，我是苏鹏。' : 'Hi, I’m Darren.'}</h2>
        <p>{intro}</p>
        <ProfileRoles roles={roles} />
        <div className="studio-bio-actions">
          <Link className="studio-about-link" href={hrefFor('/about')}>{zh ? '读我的故事' : 'More about me'} <span aria-hidden="true">↗</span></Link>
          <Link className="studio-scene-toggle" href={hrefFor('/studio') + '#agents'} prefetch={false}>{zh ? '试试把任务交给 AI' : 'Try working with AI'} <span aria-hidden="true">↗</span></Link>
        </div>
      </div>
    </section>
    {children}
  </main>;
}
