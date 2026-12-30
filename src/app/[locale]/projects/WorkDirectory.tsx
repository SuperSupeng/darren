'use client';
import Image from 'next/image';
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/config';
import type { ExperienceArchiveSection } from '@/lib/experience-archive';
import { groups, townIds, type Town, type Entry, type Group } from '@/lib/portfolio/directory-types';
import { Flight, Poster } from './PortfolioArt';

type Props = { entries: Entry[]; locale: Locale; archive: ExperienceArchiveSection[] };
type State = { index: boolean; group: Group; town: Town };
const initial: State = { index: false, group: 'all', town: 'aisleping' };
function Arrow({ out = false }: { out?: boolean }) {
  return (
    <span className="arr" aria-hidden="true">
      {out ? '↗' : '→'}
    </span>
  );
}
function Visit({ entry }: { entry: Entry }) {
  return (
    <a className="cta" target="_blank" rel="noopener noreferrer" href={entry.url}>
      {entry.action} <Arrow out />
    </a>
  );
}
function Meta({ num, children }: { num: number; children: ReactNode }) {
  return (
    <div className="meta">
      <em>0{num}</em>
      <span>{children}</span>
    </div>
  );
}
function CardImage({
  item,
  priority = false,
  sizes = '(max-width:760px) 90vw, 44vw',
}: {
  item: Entry;
  priority?: boolean;
  sizes?: string;
}) {
  return (
    <Image
      alt={item.alt}
      src={item.image}
      fill
      sizes={sizes}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
    />
  );
}
export default function WorkDirectory({ locale, entries, archive }: Props) {
  const zh = locale === 'zh';
  const t = (cn: string, en: string) => (zh ? cn : en);
  const labels: Record<Group, string> = {
    all: t('全部', 'All'),
    products: t('产品', 'Products'),
    organizations: t('组织实践', 'Organizations'),
    global: t('跨国合作', 'Cross-border work'),
    developers: t('开发者活动', 'Developer events'),
  };
  const [state, setState] = useState<State>(initial);
  const [story, setStory] = useState<Entry | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const details = useRef<HTMLDetailsElement>(null);
  const { index, group, town } = state;
  const directory = new Map(entries.map((item) => [item.id, item]));
  const find = (id: string) => directory.get(id)!;
  const product = find('globaltechevents'),
    festival = find('aix-creation-festival'),
    rumata = find('rumata-workshop'),
    guan = find('guanmu'),
    village = find(town);
  const related = story?.related ? directory.get(story.related) : undefined;
  const byGroup = (name: Group) => entries.filter((e) => name === 'all' || e.group === name);
  const detailPath = (item: Entry) => group === 'all' ? item.path : `${item.path}?from=${group}`;
  const intro = t('作品介绍', 'Project story');
  // Keep old studio links, deep links to archive entries and language switches working.
  useEffect(() => {
    let frame = 0;
    const sync = () => {
      const hash = location.hash.slice(1);
      const target = document.getElementById(hash);
      const past = !!target?.closest('#experience-archive');
      const products = hash === 'product-workbench';
      const filter = groups.find((k) => hash === 'index-' + k);
      const townId = townIds.find((k) => hash === 'towns-' + k);
      const row = hash.startsWith('product-') || hash.startsWith('case-');
      const showAll = !!filter || past || products || row || hash === 'index';
      setState({
        index: showAll,
        group: products ? 'products' : (filter ?? 'all'),
        town: townId ?? initial.town,
      });
      if (past && details.current) details.current.open = true;
      cancelAnimationFrame(frame);
      if (!hash) return;
      const destination = townId
        ? 'towns'
        : filter || hash === 'work-archive' || products || hash === 'index' || hash === 'selected'
          ? 'directory-top'
          : hash;
      frame = requestAnimationFrame(() =>
        document.getElementById(destination)?.scrollIntoView({ block: 'start', behavior: 'instant' }),
      );
    };
    const begin = requestAnimationFrame(sync);
    window.addEventListener('hashchange', sync);
    return () => {
      cancelAnimationFrame(begin);
      cancelAnimationFrame(frame);
      window.removeEventListener('hashchange', sync);
    };
  }, []);
  useEffect(() => {
    const panel = dialog.current;
    if (!story || !panel) return;
    if (!panel.open) panel.showModal();
    panel.scrollTop = 0;
    panel.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true });
  }, [story]);
  function save(fragment: string) {
    window.history.replaceState(null, '', location.pathname + location.search + (fragment ? '#' + fragment : ''));
  }
  function changeView(toIndex: boolean, back = false) {
    setState({ ...initial, index: toIndex });
    save(toIndex ? 'index' : '');
    if (back) {
      document.getElementById(toIndex ? 'all-projects' : 'featured-projects')?.focus({ preventScroll: true });
      document.getElementById('directory-top')?.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  }
  function open(e: MouseEvent<HTMLAnchorElement>, item: Entry) {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0 || !dialog.current?.showModal) return;
    e.preventDefault();
    setStory(item);
  }
  function preview(item: Entry, label: string) {
    return (
      <a
        className="line"
        href={'/' + locale + item.path}
        onClick={(e) => open(e, item)}
        aria-haspopup="dialog"
        aria-label={label + ' · ' + item.name}
      >
        {label} <Arrow />
      </a>
    );
  }
  function cover(item: Entry, style: string, children: ReactNode) {
    return (
      <a
        className={'photo ' + style}
        href={'/' + locale + item.path}
        onClick={(e) => open(e, item)}
        aria-haspopup="dialog"
        aria-label={t('了解', 'View ') + item.name}
      >
        {children}
      </a>
    );
  }
  return (
    <main id="main-content" tabIndex={-1} className="folio">
      <noscript>
        <style>
          {
            '.folio #index[hidden]{display:block!important}.folio :is(.switch,.filter,.next,.town-buttons){display:none}'
          }
        </style>
      </noscript>
      <div className="wrap">
        <div className="head" id="directory-top">
          <h1>
            {t('作品与实践', 'Portfolio')}
            <Image width={42} height={42} src="/images/peng-seal-v1.png" alt="" className="seal" />
          </h1>
          <div role="group" className="switch" aria-label={t('浏览方式', 'Browse work')}>
            <button
              id="featured-projects"
              aria-pressed={!index}
              aria-controls="selected"
              onClick={() => changeView(false)}
            >
              <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M10.5 1.5C10.7 8.2 13 11 20 12c-7 .7-9 3.5-9.5 10.5C10 16 8 13 1 12c6.5-.6 9-4 9.5-10.5M19.5.5c.3 3.4 1 4.2 4 4.5-3 .4-3.7 1-4 4.2-.3-3.2-1-3.8-4-4.2 3-.3 3.7-1.1 4-4.5" />
              </svg>
              {t('精选作品', 'Highlights')}
            </button>
            <button id="all-projects" aria-pressed={index} aria-controls="index" onClick={() => changeView(true)}>
              <svg
                width="18"
                height="18"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                aria-hidden="true"
              >
                <path d="M1 4h2m3 0h13M1 10h2m3 0h13M1 16h2m3 0h13" />
              </svg>
              {t('全部项目', 'All projects')} <small>{entries.length}</small>
            </button>
          </div>
        </div>
        <section id="selected" hidden={index} aria-labelledby="featured-projects">
          <nav className="print-rack" aria-label={t('跳到精选作品', 'Jump to a highlight')}>
            {[product, find('aisleping'), festival, rumata, guan].map((item,i) => (
              <Link key={item.id} href={'#'+['events','towns','festival','testing','timber'][i]}>
                <span>
                  <Image
                    src={item.photo ?? item.image}
                    fill
                    alt=""
                    sizes={item.id === 'globaltechevents' ? '(max-width:760px) 78vw, 32vw' : '(max-width:760px) 49vw, 20vw'}
                    loading="eager"
                  />
                </span>
                <strong><i aria-hidden="true">0{i+1}</i>{i===1?t('三座像素小镇','Pixel towns'):item.name}</strong>
              </Link>
            ))}
          </nav>
          <article className="feature" id="work-archive">
            <span id="events" className="exhibit-anchor"/>
            {cover(
              product,
              'gte',
              <>
                <span className="piece">
                  <CardImage item={product} priority sizes="(max-width:760px) 90vw, 54vw" />
                </span>
                <Flight />
              </>,
            )}
            <div className="copy">
              <Meta num={1}>{t('独立产品 · AI 运营实验', 'Independent project · AI operations')}</Meta>
              <h2 className="latin" lang="en">
                {product.name}
              </h2>
              <p>{product.intro}</p>
              <div className="actions">
                <Visit entry={product} />
                {preview(product, t('看 AI 运营实验', 'How AI runs the site'))}
              </div>
            </div>
          </article>
          <article className="towns rise" id="towns" aria-labelledby="townstitle">
            <div className="town-head">
              <div>
                <Meta num={2}>{t('系列作品 · 线上空间', 'Series · Virtual spaces')}</Meta>
                <h2 id="townstitle">{t('三座像素小镇', 'Three pixel towns')}</h2>
              </div>
              <div className="town-buttons" role="group" aria-label={t('切换小镇', 'Choose a town')}>
                {townIds.map((id) => {
                  const entry = find(id);
                  return (
                    <button
                      key={id}
                      id={'towns-' + id}
                      aria-pressed={town === id}
                      aria-controls="town-body"
                      onClick={() => {
                        setState({ ...state, town: id });
                        save('towns-' + id);
                      }}
                    >
                      <Image width={110} height={75} src={entry.image} alt="" />
                      <span>
                        {entry.label}
                        <small>{entry.theme}</small>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
            <div id="town-body" className="town-body" aria-live="polite">
              <a
                href={'/' + locale + village.path}
                className="town-picture"
                data-town={town}
                onClick={(e) => open(e, village)}
                aria-label={t('了解', 'View ') + village.name}
                aria-haspopup="dialog"
              >
                <Image
                  key={town}
                  id="town-image"
                  src={village.image}
                  alt={village.alt}
                  fill
                  sizes="(max-width:760px) 90vw, 52vw"
                />
              </a>
              <div className="copy">
                <div id="town-role">{village.byline}</div>
                <h3 id="town-name">{village.name}</h3>
                <p>{village.intro}</p>
                <div className="actions">
                  <Visit entry={village} />
                  {preview(village, intro)}
                </div>
              </div>
            </div>
          </article>
          <div className="duo">
            <article className="rise" id="festival">
              {cover(
                festival,
                'festival',
                <>
                  <Poster />
                  <span className="piece">
                    <CardImage item={festival} />
                  </span>
                </>,
              )}
              <div className="copy">
                <Meta num={3}>{t('组织实践 · 发起人', 'Community · Initiator')}</Meta>
                <h2>{festival.name}</h2>
                <p>{festival.intro}</p>
                <div className="actions">
                  {preview(festival, t('40 座城市如何协作？', 'How 40 cities worked together'))}
                </div>
              </div>
            </article>
            <article className="rise rumata" id="testing">
              {cover(
                rumata,
                'ruma',
                <>
                  <span className="piece">
                    <CardImage item={rumata} />
                  </span>
                  <span className="tape" />
                </>,
              )}
              <div className="copy">
                <Meta num={4}>{t('跨国合作 · 发起人', 'Cross-border work · Organizer')}</Meta>
                <h2>{rumata.name}</h2>
                <p>{rumata.intro}</p>
                <div className="actions">{preview(rumata, t('了解这次产品测试', 'Inside the product test'))}</div>
              </div>
            </article>
          </div>
          <article className="guan rise" id="timber">
            <div className="copy">
              <Meta num={5}>{t('交互作品 · 古建筑', 'Interactive study · Architecture')}</Meta>
              <h2>{guan.name}</h2>
              <p>{guan.intro}</p>
              <div className="actions">
                <Visit entry={guan} />
                {preview(guan, intro)}
              </div>
            </div>
            {cover(
              guan,
              '',
              <span className="arch">
                <Image
                  width={1600}
                  height={1000}
                  src={guan.image}
                  alt={guan.alt}
                  sizes="(max-width:760px) 185vw, 127vw"
                />
              </span>,
            )}
          </article>
          <div className="next">
            <button className="line" onClick={() => changeView(true, true)}>
              {t('浏览全部 ' + entries.length + ' 个项目', 'Browse all ' + entries.length + ' projects')}{' '}
              <Arrow />
            </button>
          </div>
        </section>
        <section id="index" aria-labelledby="all-projects" hidden={!index}>
          <div
            className="filter"
            id="product-workbench"
            role="group"
            aria-label={t('按类型筛选', 'Filter by type')}
          >
            {groups.map((key) => (
              <button
                key={key}
                id={'index-' + key}
                aria-pressed={group === key}
                onClick={() => {
                  setState({ ...state, group: key });
                  save('index-' + key);
                }}
              >
                {labels[key]} <small>{byGroup(key).length}</small>
              </button>
            ))}
          </div>
          <div aria-live="polite">
            {byGroup(group).map((item) => (
              <a
                className="row"
                key={item.id}
                id={(item.url ? 'product-' : 'case-') + item.id}
                href={'/' + locale + detailPath(item)}
                onClick={(e) => open(e, item)}
                aria-haspopup="dialog"
              >
                <Image alt="" src={item.image} width={110} height={66} />
                <b>{item.name}</b>
                <span>{labels[item.group]}</span>
                <span className="role">{item.role}</span>
                <Arrow />
              </a>
            ))}
          </div>
          <details id="experience-archive" ref={details} suppressHydrationWarning>
            <summary>{t('更多活动、演讲与交流', 'More events and talks')}</summary>
            {archive.map((section) => (
              <section key={section.id} id={section.id}>
                <h3>{section.title}</h3>
                <ul>
                  {section.entries.map((item) => (
                    <li key={item.id} id={item.id}>
                      <span>{item.title}</span>
                      <small>{[item.role, item.date].filter(Boolean).join(' · ')}</small>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </details>
          <div className="next">
            <button className="line" onClick={() => changeView(false, true)}>
              {t('返回精选作品', 'Back to highlights')} ↑
            </button>
          </div>
        </section>
        <div className="footer">
          <h2>{t('你在探索什么新方向？', 'What are you exploring?')}</h2>
          <div className="actions">
            <Link className="cta" href="/collaborate">
              {t('与我合作', 'Work with me')} <Arrow />
            </Link>
            <Link className="line" href="/consulting">
              {t('咨询与顾问', 'Consulting & advisory')} <Arrow />
            </Link>
          </div>
        </div>
      </div>
      <dialog
        ref={dialog}
        onClose={() => setStory(null)}
        aria-labelledby="storytitle"
        onClick={(e) => {
          if (e.target === dialog.current && e.clientX < e.currentTarget.getBoundingClientRect().left)
            dialog.current?.close();
        }}
      >
        <div className="dhead">
          <span>{story && labels[story.group]}</span>
          <button aria-label={t('关闭详情', 'Close details')} onClick={() => dialog.current?.close()}>
            ×
          </button>
        </div>
        {story && (
          <article id="story">
            <h2 tabIndex={-1} id="storytitle">
              {story.name}
            </h2>
            <p className="by">
              {story.role} · {story.date}
            </p>
            <Image
              alt={story.photo ? '' : story.alt}
              src={story.photo ?? story.image}
              width={960}
              height={540}
              sizes="(max-width:650px) 84vw, 550px"
            />
            {story.text.map((p) => (
              <p key={p}>{p}</p>
            ))}
            <p className="note">{story.result}</p>
            <div className="actions">
              {story.url && <Visit entry={story} />}
              {story.id === 'agent-speaking' && (
                <Link className="cta" href="/blog/managing-31-ai-employees">
                  {t('阅读完整文章', 'Read the essay')} <Arrow />
                </Link>
              )}
              <Link className={!story.url && story.id !== 'agent-speaking' ? 'cta' : 'line'} href={detailPath(story)}>
                {story.url ? t('独立页面', 'Project page') : story.action} <Arrow />
              </Link>
              {story.id === 'agent-speaking' && (
                <Link className="line" href="/consulting#ai-organization">
                  {t('讨论组织创新', 'AI and organizations')} <Arrow />
                </Link>
              )}
            </div>
            {related && (
              <div className="related">
                <small>{t('相关作品', 'Related work')}</small>
                <button onClick={() => setStory(related)}>
                  {related.name} <Arrow />
                </button>
              </div>
            )}
          </article>
        )}
      </dialog>
    </main>
  );
}
