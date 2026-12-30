'use client';

import Image from 'next/image';
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Link } from '@/i18n/navigation';
import { agiVillaUrl, datawhaleUrl } from '@/lib/site-config';

const organizations = {
  Datawhale: {
    logo: 'datawhale', width: 480, height: 68, url: datawhaleUrl,
    story: '/work/datawhale-city-ecosystem',
    zh: { lines: ['一个专注于人工智能', '与数据科学的开源社区。'], story: '我的社区经历' },
    en: { lines: ['An open-source community', 'for AI and data science.'], story: 'My community work' },
  },
  'AGI Villa': {
    logo: 'agi-villa', width: 354, height: 75, url: agiVillaUrl,
    story: '/blog/why-i-started-agi-villa',
    zh: { lines: ['一家由社区驱动的', 'AI 原生 Venture Studio。'], story: '创业手记' },
    en: { lines: ['A community-driven,', 'AI-native venture studio.'], story: 'Our founding story' },
  },
} as const;

type Organization = keyof typeof organizations;

// The illustrated home scrolls inside transformed layers. A native popover keeps
// the card in the top layer while retaining document order and theme inheritance.
function placeCard(trigger: HTMLElement, card: HTMLElement) {
  const anchor = trigger.getBoundingClientRect();
  const edge = 12;
  const viewport = document.documentElement.clientWidth;
  const height = window.innerHeight;
  if (anchor.bottom <= 0 || anchor.top >= height) {
    card.hidePopover();
    return;
  }
  const width = card.offsetWidth;
  const center = anchor.left + anchor.width / 2;
  const left = Math.max(edge, Math.min(center - width / 2, viewport - width - edge));
  const below = height - anchor.bottom;
  // Prefer the space above the line so the next name and sentence stay readable.
  const above = anchor.top > card.offsetHeight + edge + 80 ||
    (below < card.offsetHeight + edge && anchor.top > below);
  const top = above ? anchor.top - card.offsetHeight : anchor.bottom;
  card.style.left = left + 'px';
  card.style.top = Math.max(edge, Math.min(top, height - card.offsetHeight - edge)) + 'px';
  card.style.setProperty('--pin', Math.max(24, Math.min(center - left, width - 24)) + 'px');
  card.dataset.side = above ? 'above' : 'below';
}

function OrganizationCard({ name, locale }: { name: Organization; locale: string }) {
  const id = useId();
  const org = organizations[name];
  const zh = locale === 'zh';
  const { lines, story } = zh ? org.zh : org.en;
  const button = useRef<HTMLButtonElement>(null);
  const card = useRef<HTMLSpanElement>(null);
  const preview = useRef(false);
  const timer = useRef<number | undefined>(undefined);
  const [open, setOpen] = useState(false);

  function cancelClose() {
    window.clearTimeout(timer.current);
  }

  useEffect(() => cancelClose, []);

  useLayoutEffect(() => {
    const anchor = button.current;
    const panel = card.current;
    if (!open || !anchor || !panel) return;
    const position = () => placeCard(anchor, panel);
    position();
    const observer = new ResizeObserver(position);
    observer.observe(panel);
    observer.observe(anchor);
    window.addEventListener('resize', position);
    window.addEventListener('scroll', position, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', position);
      window.removeEventListener('scroll', position);
    };
  }, [open]);

  return <span className="org-mention" data-org={org.logo}
    onPointerEnter={cancelClose}
    onPointerLeave={() => {
      if (preview.current) timer.current = window.setTimeout(() => {
        if (preview.current && !card.current?.contains(document.activeElement)) card.current?.hidePopover();
      }, 200);
    }}
    onBlur={event => {
      if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) card.current?.hidePopover?.();
    }}>
    <button ref={button} type="button" className="org-name" popoverTarget={id}
      aria-expanded={open} aria-controls={id}
      onPointerEnter={event => {
        if (event.pointerType !== 'mouse' || !card.current?.showPopover || card.current.matches(':popover-open')) return;
        preview.current = true;
        card.current.showPopover();
      }}
      onClick={event => {
        if (!card.current?.showPopover) {
          window.open(org.url, '_blank', 'noopener,noreferrer');
        } else if (preview.current) {
          // Clicking after hovering pins the card instead of closing it.
          event.preventDefault();
          preview.current = false;
          cancelClose();
        }
      }}>
      {name}<svg aria-hidden="true" viewBox="0 0 100 6" preserveAspectRatio="none">
        <path d="M1 4Q35 -1 99 2Q70 2 27 5L4 5Z" fill="currentColor" />
      </svg>
    </button>
    <span id={id} ref={card} popover="auto" role="group" aria-label={name}
      className="org-popover" onBeforeToggle={event => {
        const opening = event.newState === 'open';
        if (!opening) { cancelClose(); preview.current = false; }
        setOpen(opening);
      }}>
      <span className="org-postcard">
        <span className="org-scene">
          <Image src={`/logo/${org.logo}.webp`} width={org.width} height={org.height}
            alt={name} unoptimized />
        </span>
        <span className="org-description">
          <span>{lines[0]}</span>{!zh && ' '}<span>{lines[1]}</span>
        </span>
        <span className="org-links">
          <Link href={org.story}>{story}<span aria-hidden="true">→</span></Link>
          <a href={org.url} target="_blank" rel="noopener noreferrer"
            aria-label={zh ? `访问 ${name} 官网` : `Visit the ${name} website`}>
            {zh ? '访问官网' : 'Website'}<span aria-hidden="true">↗</span>
          </a>
        </span>
        <button type="button" className="org-close" aria-label={zh ? '关闭名片' : 'Close card'}
          popoverTarget={id} popoverTargetAction="hide"
          onClick={() => button.current?.focus({ preventScroll: true })}>
          <svg aria-hidden="true" viewBox="0 0 16 16" width="15" height="15" fill="none"
            stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="m3 3 10 10M13 3 3 13" /></svg>
        </button>
      </span>
    </span>
  </span>;
}

export default function OrganizationIntro({ text, locale }: { text: string; locale: string }) {
  return <p>{text.split(/(Datawhale|AGI Villa)/).map(part =>
    part === 'Datawhale' || part === 'AGI Villa'
      ? <OrganizationCard key={part} name={part} locale={locale} />
      : part,
  )}</p>;
}
