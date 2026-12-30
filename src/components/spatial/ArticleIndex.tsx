'use client';

import { useRef, useState, type ReactNode } from 'react';
import type { Locale } from '@/i18n/config';
import { Link } from '@/i18n/navigation';
import { journalTopics, type JournalEntry, type JournalTopic } from '@/lib/journal';
import { rssPath } from '@/lib/site-config';

type Filters = JournalTopic | 'all';

function ArticleRow({ entry, locale }: { entry: JournalEntry; locale: Locale }) {
  const zh = locale === 'zh';
  const { slug, title, date, dateLabel, readingTime, related } = entry;
  return (
    <article>
      <div className="entry">
        {date ? (
          <time className="date" dateTime={date}>
            {dateLabel}
          </time>
        ) : (
          <span className="date">{dateLabel}</span>
        )}
        <h4>
          <Link prefetch={false} href={'/blog/' + slug}>
            {title}
          </Link>
        </h4>
        <span className="minutes">
          {readingTime} {zh ? '分钟' : 'min'}
        </span>
      </div>
      <details id={'note-' + slug}>
        <summary className="expand" aria-label={(zh ? '文章导读 · ' : 'Preview · ') + title}>
          <i aria-hidden="true" />
        </summary>
        <div className="abstract">
          <strong>{journalTopics[entry.topic][locale]}</strong>
          <p>{entry.summary}</p>
          <div className="further">
            <Link prefetch={false} href={'/blog/' + slug}>
              {zh ? '阅读全文' : 'Read the article'} ↗
            </Link>
            {slug === 'managing-31-ai-employees' && (
              <Link prefetch={false} href="/projects/globaltechevents">
                {zh ? '看相关产品' : 'Related project'} · GlobalTechEvents ↗
              </Link>
            )}
            {related && (
              <Link prefetch={false} href={'/blog/' + related.slug}>
                {zh ? '延伸阅读' : 'Read next'} · {related.title} ↗
              </Link>
            )}
          </div>
        </div>
      </details>
    </article>
  );
}

// Keep the illustrated features and the podcast on the server. Only the index filters need state.
export function ArticleIndex({
  entries,
  locale,
  children,
  short,
}: {
  entries: JournalEntry[];
  locale: Locale;
  children: ReactNode;
  short?: string;
}) {
  const zh = locale === 'zh';
  const [filter, setFilter] = useState<Filters>('all');
  const archive = useRef<HTMLElement>(null);
  const visible = entries.filter((entry) => filter === 'all' || entry.topic === filter);
  const groups = [...new Set(visible.map((item) => item.year))];
  const topics = (Object.keys(journalTopics) as JournalTopic[]).filter((topic) =>
    entries.some((e) => e.topic === topic),
  );
  const filters: Filters[] = ['all', ...topics];

  return (
    <>
      <div
        onClick={(event) => {
          if (
            !short ||
            !(event.target instanceof Element) ||
            !event.target.closest('a[data-short-read]') ||
            event.defaultPrevented ||
            event.metaKey ||
            event.ctrlKey ||
            event.shiftKey ||
            event.altKey
          )
            return;
          event.preventDefault();
          setFilter('all');
          requestAnimationFrame(() => {
            const note = document.getElementById('note-' + short);
            if (note instanceof HTMLDetailsElement) {
              note.open = true;
              note.querySelector('summary')?.focus({ preventScroll: true });
            }
            archive.current?.scrollIntoView({ block: 'start' });
          });
        }}
      >
        {children}
      </div>
      <section className="wrap archive" id="notes-index" ref={archive} aria-labelledby="archive-title">
        <div className="section-title">
          <h2 id="archive-title">
            {zh ? '全部文章' : 'All articles'}
            <small aria-live="polite">
              {zh ? visible.length + ' 篇' : '(' + visible.length + ')'}
            </small>
          </h2>
          <a href={rssPath} target="_blank" rel="noopener noreferrer">
            {zh ? 'RSS 订阅' : 'RSS feed'} ↗
          </a>
        </div>
        <div className="filters" role="group" aria-label={zh ? '按主题筛选' : 'Filter by topic'}>
          {filters.map((id) => (
            <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}>
              {id === 'all' ? (zh ? '全部' : 'All') : journalTopics[id][locale]}
            </button>
          ))}
        </div>
        <noscript>
          <style>{'.journal .filters {display:none}'}</style>
        </noscript>
        {groups.map((year) => (
          <section key={year} className="year">
            <h3>{year}</h3>
            <div>
              {visible
                .filter((e) => e.year === year)
                .map((entry) => (
                  <ArticleRow key={entry.slug} entry={entry} locale={locale} />
                ))}
            </div>
          </section>
        ))}
      </section>
    </>
  );
}
