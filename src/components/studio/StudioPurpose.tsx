import 'server-only';

import Image from 'next/image';
import Signature from '../spatial/Signature';
import { Link } from '@/i18n/navigation';
import { getPostBySlug } from '@/lib/blog';
import { createEmailHref } from '@/lib/contact';
import { getWorkById } from '@/lib/portfolio';
import { getSiteContent } from '@/lib/siteContent';
import type { StudioItem } from './types';
import './studio-purpose.css';
import { ProjectWindow, Postmark, RecordLabel, TopicArt } from './PaperArt';

function Arrow() {
  return <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
    <path d="M3 17 17 3M4 3h13v13"/>
  </svg>;
}

function Chapter({ id, label, title, href, action }: {
  id: string; label: string; title: string; href: string; action: string;
}) {
  return <header className="studio-purpose-heading">
    <div><p className="studio-chapter">{label}</p><h2 id={id}>{title}</h2></div>
    <Link className="studio-purpose-link" href={href}>{action}<Arrow /></Link>
  </header>;
}

function ProjectArt({ item }: { item: Pick<StudioItem, 'id' | 'image'> }) {
  return <div className="studio-purpose-photo" data-project={item.id}>
    {item.id === 'agent-speaking'
      ? <div className="studio-orbits" aria-hidden="true">
        {[7, 11, 13].map(count => <i key={count}>
          {Array.from({ length: count }, (_, j) => <b key={j}
            style={{ transform: `rotate(${360 * j / count}deg) translateX(50%)` }} />)}
        </i>)}
        <span>31</span>
      </div>
      : <Image src={item.image} alt="" fill sizes="(max-width: 899px) 88vw, (max-width: 1400px) 44vw, 615px" />}
  </div>;
}

export default function StudioPurpose({ locale }: { locale: string }) {
  const zh = locale === 'zh';
  const { podcast, home, products } = getSiteContent(locale);
  const { collaboration } = home;
  const work = home.work.map(item => {
    const entry = getWorkById(locale, item.id);
    const product = products.items.find(product => product.id === item.id);
    const href = item.id === 'agent-speaking' ? entry?.noteHref : product?.url ?? entry?.href;
    const image = product?.image ?? entry?.image;
    if (!href || !image) throw new Error(`Missing home project: ${locale}/${item.id}`);
    return { ...item, image, href, linkProps: product ? { target: '_blank', rel: 'noopener noreferrer' } : {} };
  });
  const notes = home.notes.map(note => {
    const post = getPostBySlug(note.slug, locale);
    if (!post) throw new Error(`Missing home article: ${locale}/${note.slug}`);
    return { ...note, title: post.title, image: post.image.url, date: post.date?.replaceAll('-', '.') ?? post.archiveYear };
  });
  const paths = [
    { title: collaboration.consulting, body: collaboration.advice, href: '/consulting', art: 0 },
    { title: collaboration.ventures, body: collaboration.partnership, href: '/collaborate#ventures', art: 2 },
  ];

  return <div className="studio-purpose">
    <section className="field-projects" aria-labelledby="home-practice-title">
      <ProjectWindow />
      <Chapter id="home-practice-title" label="02 / Selected work" title={zh ? '作品与实践' : 'Selected work'}
        href="/projects" action={zh ? '查看全部作品与实践' : 'View all work'} />
      <div className="studio-projects">
        <div className="studio-reel">
          <div className="studio-reel-shots" aria-hidden="true">
            {work.map(item => <Link key={item.id} className="studio-shot" href={item.href} {...item.linkProps} tabIndex={-1}>
              <ProjectArt item={item} />
            </Link>)}
          </div>
          <Postmark />
          <nav className="studio-reel-index" aria-label={zh ? '选择项目' : 'Select project'}>
            {work.map((item, i) => <Link href={`#project-${item.id}`} key={item.id} aria-label={item.title}>
              {String(i + 1).padStart(2, '0')}
            </Link>)}
          </nav>
        </div>
        <div className="studio-purpose-cases">
          {work.map((item, i) => <article className="studio-purpose-case" id={`project-${item.id}`} key={item.id}>
            <ProjectArt item={item} />
            <div className="studio-project-caption">
              <p><span className="studio-case-number">{String(i + 1).padStart(2, '0')} &nbsp; / &nbsp; </span>{item.meta}</p>
              <h3><Link href={item.href} {...item.linkProps}>{item.title}<Arrow /></Link></h3>
              <div className="studio-story">
                {item.paragraphs.map(text => <p key={text}>{text}</p>)}
              </div>
              <div className="studio-story-links">
                <Link href={item.href} {...item.linkProps}>{item.action} ↗</Link>
                {item.id === 'agent-speaking' && <Link href="/studio#agents">{zh ? '体验人机协作' : 'Try the delegation exercise'} ↗</Link>}
              </div>
            </div>
          </article>)}
        </div>
      </div>
    </section>
    <section className="field-journal" aria-labelledby="home-writing-title">
      <Chapter id="home-writing-title" label="03 / Journal" title={zh ? '文章与播客' : 'Writing & podcast'}
        href="/blog" action={zh ? '全部文章' : 'All writing'} />
      <p className="studio-journal-intro">{home.journal}</p>
      <div className="studio-journal">
        <div>
          <h3>{zh ? '近期文章' : 'Recent writing'}</h3>
          <div className="studio-purpose-note-list">
            {notes.map(item => <Link className="studio-purpose-note" key={item.slug} href={`/blog/${item.slug}`}>
              <div className="studio-purpose-photo"><Image src={item.image} alt="" fill sizes="(max-width: 600px) 85px, 148px" /></div>
              <div>
                <p>{item.label} · {item.date}</p>
                <h4>{item.title}</h4>
                <p className="studio-note-summary">{item.summary}</p>
                <span className="studio-read">{zh ? '阅读全文' : 'Read article'} ↗</span>
              </div>
            </Link>)}
          </div>
        </div>
        <div className="studio-podcast-column">
          <Link className="studio-purpose-podcast" href="/podcast">
            <div className="journal-wave" aria-hidden="true">
              {Array.from({ length: 36 }, (_, i) => <i key={i} style={{
                height: `${17 + Math.round(78 * Math.sin(i * .34) ** 2 * Math.abs(Math.cos(i * 1.12)))}%`,
                animationDelay: `${-.07 * i}s`, animationDuration: `${.68 + i % 7 * .13}s`,
              }} />)}
            </div>
            <div className="studio-vinyl" aria-hidden="true"><RecordLabel /></div>
            <div>
              <span>Re:Organize &nbsp; / &nbsp; Podcast</span>
              <h3>{zh ? podcast.hero.title : 'Re:Organize'} <Arrow /></h3>
            </div>
          </Link>
          <div className="studio-story">
            <p>{home.podcastLead}</p>
            <p>{home.podcastBody}</p>
          </div>
          <div className="studio-story-links">
            <a href={podcast.listenUrl} target="_blank" rel="noopener noreferrer">{podcast.listenCta} ↗</a>
          </div>
        </div>
      </div>
    </section>
    <section aria-labelledby="home-consulting-title">
      <Chapter id="home-consulting-title" label="04 / Collaboration" title={collaboration.title}
        href="/collaborate" action={zh ? '了解合作方式' : 'Ways to work together'} />
      <div className="studio-purpose-consulting">
        <div className="studio-inquiry">
          <p>{collaboration.intro}</p>
          <p>{collaboration.context}</p>
          <p>{collaboration.lead}</p>
          <div className="studio-mail" aria-hidden="true">
            <div className="mail-back"><div className="mail-flap" />
              <div className="mail-letter"><Signature /><i /></div>
              <div className="mail-fold" />
            </div>
          </div>
        </div>
        <div className="studio-purpose-services">
          {paths.map(item => <Link href={item.href} key={item.href}>
            <TopicArt index={item.art} /><div><h3>{item.title}</h3><p>{item.body}</p></div><Arrow />
          </Link>)}
          <div className="studio-invitation">
            <p>{collaboration.invitation}</p>
            <a className="studio-about-link" href={createEmailHref()}>{zh ? '给我写信' : 'Email me'} ↗</a>
          </div>
        </div>
      </div>
    </section>
  </div>;
}
