'use client';

import { useEffect, useRef, useState } from 'react';
import { useLocale } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import Signature from './Signature';
import './masthead.css';
import HeaderContact from './HeaderContact';
import type { Locale } from '@/i18n/config';
import { useStudioSettings } from './StudioSettings';
import { navigationLinks as roomLinks } from '@/lib/site-config';

function LightIcon({ evening }: { evening: boolean }) {
  return <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" aria-hidden="true">
    {evening ? <path d="M16.7 12.2A7 7 0 0 1 7.8 3.3a7 7 0 1 0 8.9 8.9Z" /> : <><circle cx="10" cy="10" r="3.5" /><path d="M10 1v2m0 14v2M1 10h2m14 0h2M3.6 3.6 5 5m10 10 1.4 1.4M3.6 16.4 5 15M15 5l1.4-1.4" /></>}
  </svg>;
}

export default function SpatialHeader({ blogLocalesBySlug }: { blogLocalesBySlug: Record<string, string[]> }) {
  const locale = useLocale();
  const zh = locale === 'zh';
  const pathname = usePathname();
  const { lighting, setLighting } = useStudioSettings();
  const home = pathname === '/';
  const [onSky, setOnSky] = useState(true);
  const [open, setOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const slug = pathname.match(/^\/blog\/([^/]+)$/)?.[1];
  const availableLocales = slug ? blogLocalesBySlug[slug] as Locale[] | undefined : undefined;
  const current = (href: string) => {
    if (href === '/') return pathname === '/' || pathname === '/studio';
    if (href === '/blog') {
      return pathname === '/blog' || pathname.startsWith('/blog/') || pathname === '/podcast';
    }
    if (href === '/collaborate') return ['/collaborate', '/consulting', '/services'].includes(pathname);
    if (href === '/projects') {
      return pathname === '/projects' || pathname.startsWith('/projects/') || pathname === '/work' || pathname === '/build' || pathname.startsWith('/work/');
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };
  const hrefFor = (href: string) => `${href}${lighting === 'evening' ? '?light=evening' : ''}`;

  useEffect(() => {
    if (!home) return;
    const ending = headerRef.current?.parentElement?.querySelector('.home-ending');
    const sync = () => {
      // An expanded link list or a short screen can put the signature or
      // social links behind the sticky header instead of the painted sky.
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4
        && ending != null && Math.abs(ending.getBoundingClientRect().top) <= 4;
      const sky = document.querySelector('.summit-sequence')?.getBoundingClientRect();
      setOnSky((sky ? sky.bottom > window.innerHeight - 20 : window.scrollY < 32) || atEnd);
    };
    sync();
    const resize = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(sync);
    if (ending) resize?.observe(ending);
    window.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    return () => {
      resize?.disconnect();
      window.removeEventListener('scroll', sync);
      window.removeEventListener('resize', sync);
    };
  }, [home]);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setOpen(false));
    return () => cancelAnimationFrame(frame);
  }, [pathname]);
  useEffect(() => {
    if (!open) return;
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setOpen(false); buttonRef.current?.focus(); }
    };
    window.addEventListener('keydown', escape);
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !headerRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', outside);
    return () => { window.removeEventListener('keydown', escape); document.removeEventListener('pointerdown', outside); };
  }, [open]);

  return <header ref={headerRef} onBlur={event => {
    if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
  }} className="spatial-header" data-home={home} data-sky={home && onSky && !open}>
    <div className="spatial-header-row">
      <Link className="spatial-brand" href={hrefFor('/')} aria-label={zh ? 'Darren Su 首页' : 'Darren Su home'} onClick={() => setOpen(false)}>
        <Signature />
      </Link>
      <nav className="spatial-desktop-nav" aria-label={zh ? '主要导航' : 'Main navigation'}>
        {roomLinks.map(link => <Link key={link.href} href={hrefFor(link.href)} aria-current={current(link.href) ? 'page' : undefined}>{zh ? link.zh : link.en}</Link>)}
      </nav>
      <div className="spatial-header-actions">
        <HeaderContact locale={locale} menuOpen={open} onOpen={() => setOpen(false)} />
        <div className="spatial-language spatial-desktop-language"><LanguageSwitcher availableLocales={availableLocales} onSelect={() => setOpen(false)} /></div>
        <button ref={buttonRef} type="button" className="spatial-menu-toggle" aria-expanded={open} aria-controls="spatial-mobile-nav" aria-label={zh ? open ? '关闭导航' : '打开导航' : open ? 'Close navigation' : 'Open navigation'} onClick={() => setOpen(!open)}>
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">{open ? <path d="m5 5 12 12M17 5 5 17" /> : <path d="M3 7h16M3 15h16" />}</svg>
          <span>{zh ? open ? '关闭' : '菜单' : open ? 'Close' : 'Menu'}</span>
        </button>
      </div>
    </div>
    <nav id="spatial-mobile-nav" className="spatial-mobile-nav" aria-label={zh ? '页面导航' : 'Page navigation'} hidden={!open}>
      {roomLinks.map(link => <Link key={link.href} href={hrefFor(link.href)} aria-current={current(link.href) ? 'page' : undefined} onClick={() => setOpen(false)}>{zh ? link.zh : link.en}<span aria-hidden="true">↗</span></Link>)}
      <div className="spatial-menu-settings">
        <div className="spatial-language"><LanguageSwitcher availableLocales={availableLocales} onSelect={() => setOpen(false)} /></div>
        <button className="spatial-menu-light" type="button" onClick={() => setLighting(lighting === 'day' ? 'evening' : 'day')}><LightIcon evening={lighting === 'evening'} />{zh ? lighting === 'day' ? '切换暮色' : '切换日光' : lighting === 'day' ? 'Use dusk theme' : 'Use daylight theme'}</button>
      </div>
    </nav>
    <noscript>
      <style>{'.spatial-header-actions > :not(.spatial-header-contact),.spatial-desktop-nav,.spatial-footer button,.spatial-contact-options > button{display:none!important}'}</style>
      <nav className="spatial-noscript-nav" aria-label={zh ? '页面与语言' : 'Pages and languages'}>
        {roomLinks.map(link => <a key={link.href} href={`/${locale}${link.href}`}>{zh ? link.zh : link.en}</a>)}
        {(availableLocales ?? ['zh', 'en']).filter(value => value !== locale).map(value => <a key={value} href={`/${value}${pathname}`} hrefLang={value}>{value === 'zh' ? '中文' : 'English'}</a>)}
      </nav>
    </noscript>
  </header>;
}
