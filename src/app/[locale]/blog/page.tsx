import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { isLocale, type Locale } from '@/i18n/config';
import { getAllPosts } from '@/lib/blog';
import { getSeriesCopy, seriesSlugs } from '@/lib/series';
import { getSiteContent } from '@/lib/siteContent';
import { contactEmail, wechatSelectedUrl } from '@/lib/site-config';
import { featureSlugs, journalEntries, journalTopics, type JournalEntry } from '@/lib/journal';
import JsonLd from '@/components/JsonLd';
import { Link } from '@/i18n/navigation';
import { ArticleIndex } from '@/components/spatial/ArticleIndex';
import { blogStructuredData, createPageMetadata, getPageKeywords } from '@/lib/seo';
import { EditorialDesk, Notebook, RecordPlayer } from './JournalArt';
import './journal.css';

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: PageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'blog' });
  return createPageMetadata({
    locale,
    path: '/blog',
    title: t('meta.title'),
    description: t('meta.description'),
    keywords: getPageKeywords(locale, 'blog'),
  });
}

function JournalStar() {
  return (
    <svg className="journal-star" aria-hidden="true" focusable="false" width="16" height="16" viewBox="0 0 20 20">
      <path
        d="M10 1v18M1 10h18M3.64 3.64l12.72 12.72M3.64 16.36L16.36 3.64"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ArticleMeta({ entry, locale, featured }: { entry: JournalEntry; locale: Locale; featured?: boolean }) {
  return (
    <div className="by">
      {featured && <JournalStar />}
      {journalTopics[entry.topic][locale]}
      <span>
        {entry.readingTime} {locale === 'zh' ? '分钟阅读' : 'min read'}
      </span>
    </div>
  );
}

function Featured({ entries, locale }: { entries: JournalEntry[]; locale: Locale }) {
  const zh = locale === 'zh';
  const bySlug = new Map(entries.map((item) => [item.slug, item]));
  const lead = bySlug.get(featureSlugs.lead);
  const short = bySlug.get(featureSlugs.short);
  const more = [bySlug.get(featureSlugs.field), bySlug.get(featureSlugs.venture)];
  return (
    <section id="featured" aria-label={zh ? '精选文章' : 'Selected writing'}>
      {lead && (
        <article className="lead">
          <div>
            <ArticleMeta entry={lead} locale={locale} featured />
            <h2>
              <Link href={'/blog/' + lead.slug}>
                {zh && lead.title.includes('，') ? (
                  <>
                    {lead.title.slice(0, lead.title.indexOf('，') + 1).split(/(AI 员工)/).map((part, index) =>
                      part === 'AI 员工' ? <span className="keep-together" key={index}>{part}</span> : part,
                    )}
                    <br />
                    {lead.title.slice(lead.title.indexOf('，') + 1)}
                  </>
                ) : (
                  lead.title
                )}
              </Link>
            </h2>
            <p>{lead.summary}</p>
            <div className="actions">
              <Link className="btn" href={'/blog/' + lead.slug}>
                {zh ? '阅读全文' : 'Read the article'} <span aria-hidden="true">↗</span>
              </Link>
              {short && (
                <Link className="short" data-short-read="" href={'#note-' + short.slug}>
                  {zh ? 'AI 的时间表' : 'How AI plans its time'} · {short.readingTime} {zh ? '分钟' : 'min'} ↓
                </Link>
              )}
            </div>
          </div>
          <Link className="artlink" tabIndex={-1} aria-label={lead.title} href={'/blog/' + lead.slug}>
            <EditorialDesk zh={zh} />
          </Link>
        </article>
      )}
      <div className="more">
        {more.map(
          (entry) =>
            entry && (
              <Link className="sub" key={entry.slug} href={'/blog/' + entry.slug}>
                {entry.slug === featureSlugs.field ? (
                  <figure className="photo">
                    <Image
                      src="/blog/superai-china/team.jpg"
                      width={1922}
                      height={1280}
                      sizes="(max-width:560px) 25vw, 180px"
                      alt={zh ? 'SuperAI 团队走访合影' : 'With the SuperAI team'}
                    />
                  </figure>
                ) : (
                  <figure>
                    <Notebook />
                  </figure>
                )}
                <div>
                  <ArticleMeta entry={entry} locale={locale} />
                  <h3>{entry.title}</h3>
                  <p>{entry.summary}</p>
                </div>
              </Link>
            ),
        )}
      </div>
    </section>
  );
}

function Podcast({ locale, href }: { locale: Locale; href: string }) {
  const zh = locale === 'zh';
  return (
    <section className="podcast" id="podcast" aria-labelledby="podhead">
      <svg className="wave" viewBox="0 0 1440 35" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 19Q213 -4 538 16T1105 18T1440 10V36H0Z" />
      </svg>
      <div className="wrap pod-inner">
        <a
          className="album"
          aria-label={zh ? '在小宇宙订阅《重新组织》' : 'Follow Re:Organize on Xiaoyuzhou'}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
        >
          <RecordPlayer />
        </a>
        <div className="pod-copy">
          <small>{zh ? '播客 · 苏鹏主持' : 'A podcast in Mandarin hosted by Darren Su'}</small>
          <h2 id="podhead">
            <Link href="/podcast">{zh ? '重新组织' : 'Re:Organize'}</Link>
            {zh && <em lang="en">Re:Organize</em>}
          </h2>
          <p>
            {zh
              ? '当一个人能做的事越来越多，我们为什么还需要组织？'
              : 'As each of us can do more on our own, why do we still need organizations?'}
          </p>
          <p>
            {zh
              ? '在《重新组织》里，我想和创业者、企业经营者聊聊，AI 是怎样改变团队分工的。最先交给 AI 的是哪件事？有没有哪件事，试过之后，又决定自己来做？'
              : 'I ask founders and business owners how AI is changing who does what on their teams. What was the first task they gave to AI? What did they decide to take back, and why?'}
          </p>
          <a className="btn" href={href} target="_blank" rel="noopener noreferrer">
            {zh ? '在小宇宙订阅' : 'Follow on Xiaoyuzhou'} <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
      <svg className="wave end" viewBox="0 0 1440 35" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 21Q236 0 430 11T1020 18T1440 19V36H0Z" />
      </svg>
    </section>
  );
}

export default async function BlogPage({ params }: PageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const zh = locale === 'zh';
  const posts = getAllPosts(locale);
  const entries = journalEntries(posts, locale);
  const { listenUrl } = getSiteContent(locale).podcast;
  return (
    <>
      <JsonLd data={blogStructuredData(posts, locale)} />
      <main id="main-content" tabIndex={-1} className="journal">
        <ArticleIndex entries={entries} locale={locale} short={featureSlugs.short}>
          <div className="wrap">
            <div className="topline">
              <div>
                <div className="journal-imprint" aria-hidden="true">
                  <span>Darren Su</span>
                  <svg width="58" height="32" viewBox="0 0 58 32" fill="none" stroke="currentColor" strokeWidth="1.65">
                    <path d="M29 14Q19 5 5 5v21q12-2 24 4 12-6 24-4V5Q39 5 29 14v16M1 9v21h17m39-21v21H40M29 7V0m-4 8-4-6m12 6 4-6"/>
                  </svg>
                  <span>{entries.length} {zh?'篇文章':'essays'}</span>
                </div>
                <h1>
                  {zh ? '文章与播客' : 'Writing & podcast'}{' '}
                  <Image src="/images/peng-seal-v1.png" width={52} height={52} alt="" />
                </h1>
                <p className="tagline">
                  {zh
                    ? '写下我对 AI、创业与组织的思考，也记录一路上的见闻。'
                    : 'Essays on AI, startups and how we work, with notes from my travels.'}
                </p>
              </div>
              <nav aria-label={zh ? '页内导航' : 'On this page'} className="sectionnav">
                <Link href="#featured">
                  {zh ? '精选文章' : <span>Selected<span className="nav-detail"> writing</span></span>}
                </Link>
                <JournalStar />
                <Link href="#podcast">
                  <span>
                    {zh ? '播客' : 'Podcast'}
                    <span className="nav-detail">{zh ? '《重新组织》' : ' · Re:Organize'}</span>
                  </span>
                </Link>
                <JournalStar />
                <Link href="#notes-index">
                  <span>{zh ? '全部文章' : 'All articles'}<span className="nav-detail" aria-hidden="true"> ↓</span></span>
                </Link>
              </nav>
            </div>
            <Featured entries={entries} locale={locale} />
          </div>
          <Podcast locale={locale} href={listenUrl} />
        </ArticleIndex>
        <div className="wrap">
          <nav aria-label={zh ? '专题阅读' : 'Reading collections'} className="series">
            <span>{zh ? '专题阅读' : 'Collections'}</span>
            {seriesSlugs.map((slug) => (
              <Link key={slug} href={'/blog/topic/' + slug}>
                {getSeriesCopy(slug, locale).name} ↗
              </Link>
            ))}
          </nav>
          <section className="closing">
            <div>
              <h2>{zh ? '保持联系' : 'Stay in touch'}</h2>
              <p>
                {zh
                  ? '如果哪篇文章让你想起了自己的经历，欢迎写信告诉我。'
                  : 'If a story reminds you of something you’ve experienced, I’d love to hear about it.'}
              </p>
            </div>
            <div className="contact-links">
              <a href={wechatSelectedUrl} target="_blank" rel="noopener noreferrer">
                {zh ? '微信公众号' : 'WeChat'} ↗
              </a>
              <a href={listenUrl} target="_blank" rel="noopener noreferrer">
                {zh ? '订阅播客' : 'Follow the podcast'} ↗
              </a>
              <a href={'mailto:' + contactEmail}>{zh ? '给我写信' : 'Email me'} ↗</a>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
