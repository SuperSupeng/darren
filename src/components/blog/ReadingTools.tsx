'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { readingPosition, type ReadingSection } from '@/lib/article-reading';

export function CopyArticle({ zh, url }: { zh: boolean; url: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'manual'>('idle');
  useEffect(() => {
    if (state !== 'copied') return;
    const timer = setTimeout(() => setState('idle'), 2200);
    return () => clearTimeout(timer);
  }, [state]);
  return (
    <div className="copy-article">
      <button
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(url);
            setState('copied');
          } catch {
            setState('manual');
          }
        }}
        aria-live="polite"
      >
        {state === 'copied' ? (zh ? '已复制' : 'Copied') : zh ? '复制链接' : 'Copy link'}
      </button>
      {state === 'manual' && (
        <input
          aria-label={zh ? '手动复制链接' : 'Copy this link'}
          readOnly
          value={url}
          onFocus={(e) => e.target.select()}
        />
      )}
    </div>
  );
}

export default function ReadingTools({ zh, sections }: { zh: boolean; sections: ReadingSection[] }) {
  const [position, setPosition] = useState({ active: -1, percent: 0 });
  const [photo, setPhoto] = useState<{ src: string; alt: string }>();
  const rail = useRef<HTMLElement>(null);
  const index = useRef<HTMLDetailsElement>(null);
  const viewer = useRef<HTMLDialogElement>(null);
  const hasIndex = sections.length > 1;
  useEffect(() => {
    const root = rail.current;
    const prose = root?.parentElement?.querySelector<HTMLElement>('.reading-prose');
    if (!root || !prose) return;
    const headings = sections.map(({ id }) => document.getElementById(id));
    let offsets: number[] = [];
    let frame = 0;
    let inset = 0;
    let previous = { active: -1, percent: -1 };
    const update = () => {
      frame = 0;
      const { top, height } = prose.getBoundingClientRect();
      const next = readingPosition(top, height, window.innerHeight, offsets, inset);
      if (previous.active !== next.active || previous.percent !== next.percent) {
        previous = next;
        setPosition(next);
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const measure = () => {
      const top = prose.getBoundingClientRect().top;
      offsets = headings.map((h) => (h ? h.getBoundingClientRect().top - top : Infinity));
      inset = parseFloat(getComputedStyle(root).getPropertyValue('--reader-inset')) || 116;
      schedule();
    };
    const openImage = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return;
      const anchor = event.target instanceof Element && event.target.closest('a');
      const image = anchor && anchor.querySelector('img');
      const src = anchor && anchor.getAttribute('href');
      if (!src || !src.startsWith('/blog/') || !image || !viewer.current?.showModal) return;
      event.preventDefault();
      setPhoto({ src, alt: image.alt });
      viewer.current.showModal();
    };
    const dismiss = (event: PointerEvent) => {
      if (index.current?.open && event.target instanceof Node && !index.current.contains(event.target)) {
        index.current.open = false;
      }
    };
    document.addEventListener('pointerdown', dismiss);
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    observer?.observe(prose);
    measure();
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', schedule, { passive: true });
    prose.addEventListener('click', openImage);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('pointerdown', dismiss);
      observer?.disconnect();
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', schedule);
      prose.removeEventListener('click', openImage);
    };
  }, [sections]);

  useEffect(() => {
    const active = rail.current?.querySelector<HTMLElement>('.reader-list [aria-current]');
    const list = active?.parentElement;
    if (!active || !list || !list.clientHeight) return;
    if (
      active.offsetTop < list.scrollTop ||
      active.offsetTop + active.offsetHeight > list.scrollTop + list.clientHeight
    ) {
      list.scrollTop = active.offsetTop - list.clientHeight / 3;
    }
  }, [position.active]);

  const title = zh ? '本文目录' : 'Contents';
  const links = (
    <div className="reader-list">
      {sections.map(({ id, title }, i) => (
        <Link
          key={id}
          href={'#' + id}
          aria-current={position.active === i ? 'location' : undefined}
          onClick={() => {
            if (index.current) index.current.open = false;
          }}
        >
          {title}
        </Link>
      ))}
    </div>
  );

  return (
    <>
      <div className="reader-meter" aria-hidden="true">
        <i style={{ transform: 'scaleX(' + position.percent / 100 + ')' }} />
      </div>
      <aside className="reader-tools" ref={rail}>
        <div className="reader-desktop">
          <div className="reader-label">
            {hasIndex ? title : zh ? '阅读进度' : 'Progress'}
            <span>{position.percent}%</span>
          </div>
          {hasIndex && <nav aria-label={title}>{links}</nav>}
          <Link className="reader-start" href="#article-top">
            {zh ? '回到开头' : 'Back to top'} ↑
          </Link>
        </div>
        {hasIndex && (
          <details
            className="reader-mobile"
            ref={index}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                e.currentTarget.open = false;
                e.currentTarget.querySelector('summary')?.focus();
              }
            }}
            onBlur={(e) => {
              if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget as Node))
                e.currentTarget.open = false;
            }}
          >
            <summary>
              <span>{title}</span>
              <span>{sections[position.active]?.title}</span>
              <span>{position.percent}%</span>
            </summary>
            <nav aria-label={title}>{links}</nav>
          </details>
        )}
      </aside>
      <dialog
        className="reader-viewer"
        ref={viewer}
        aria-label={zh ? '查看大图' : 'Image viewer'}
        onClose={() => setPhoto(undefined)}
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        <button onClick={() => viewer.current?.close()} aria-label={zh ? '关闭大图' : 'Close image'}>
          ×
        </button>
        {photo && (
          <figure>
            <div>
              <Image src={photo.src} alt={photo.alt} fill unoptimized loading="eager" />
            </div>
            <figcaption>
              {photo.alt}{' '}
              <a href={photo.src} target="_blank" rel="noopener noreferrer">
                {zh ? '原图' : 'Original'} ↗
              </a>
            </figcaption>
          </figure>
        )}
      </dialog>
    </>
  );
}
