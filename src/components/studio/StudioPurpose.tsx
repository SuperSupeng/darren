import 'server-only';

import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import ContactActions from '@/components/ContactActions';
import { consultingCopy } from '@/lib/consulting-copy';
import { getConsultingInquiry } from '@/lib/contact';
import { getFeaturedWork } from '@/lib/portfolio';
import { getStudioContent } from '@/lib/studio-content';
import { getSiteContent } from '@/lib/siteContent';
import './studio-purpose.css';

export default function StudioPurpose({ locale }: { locale: string }) {
  const zh = locale === 'zh';
  const consulting = zh ? consultingCopy.zh : consultingCopy.en;
  const inquiry = getConsultingInquiry(locale);
  const { notes } = getStudioContent(locale);
  const work = getFeaturedWork(locale);
  const cases = ['agent-speaking', 'superai-china'].flatMap(id => work.filter(item => item.id === id));
  const podcast = getSiteContent(locale).podcast;
  const leadNote = notes[0];
  const secondaryNote = notes[1];

  return <div className="studio-purpose">
    {/* Act II: Oriental Monograph Horizontal Consulting Directory */}
    <section className="studio-purpose-consulting" aria-labelledby="home-consulting-title">
      <div className="studio-purpose-wrap">
        <header className="studio-purpose-heading">
          <div>
            <p className="studio-purpose-kicker">{consulting.home.label}</p>
            <h2 id="home-consulting-title">{zh ? '你正在考虑哪一类问题？' : 'What are you working through?'}</h2>
          </div>
          <Link className="studio-purpose-link" href="/consulting">{zh ? '了解咨询内容' : 'Explore consulting'} <span aria-hidden="true">→</span></Link>
        </header>
        <ol className="studio-purpose-directory">
          {consulting.directions.map((item, index) => {
            const number = String(index + 1).padStart(2, '0');
            return (
              <li key={item.id} className={index === 0 ? 'is-primary' : undefined}>
                <Link className="studio-purpose-row" href={`/consulting#${item.id}`}>
                  <span className="studio-purpose-num" aria-hidden="true">{number}</span>
                  <div className="studio-purpose-row-title">
                    <span className={`studio-purpose-badge${index === 0 ? ' is-primary' : ''}`}>
                      {index === 0 ? consulting.page.focusLabel : item.tag}
                    </span>
                    <h3>{item.title}</h3>
                  </div>
                  <p className="studio-purpose-row-question">{item.question}</p>
                  <span className="studio-direction-action">{zh ? '看看怎么咨询' : 'See how I can help'} <span aria-hidden="true">→</span></span>
                </Link>
              </li>
            );
          })}
        </ol>
      </div>
    </section>

    {/* Selected Work Evidence (Light Xuan Paper rhythm before Deep Tea Ink band) */}
    <section className="studio-purpose-evidence" aria-labelledby="home-practice-title">
      <div className="studio-purpose-wrap">
        <header className="studio-purpose-heading">
          <div>
            <p className="studio-purpose-kicker">{zh ? '案例与实践' : 'Selected practice'}</p>
            <h2 id="home-practice-title">{zh ? '先看看我做过什么' : 'Start with my work'}</h2>
          </div>
          <Link className="studio-purpose-link" href="/projects">{zh ? '全部案例与产品' : 'All work & products'} <span aria-hidden="true">→</span></Link>
        </header>
        <div className="studio-purpose-cases">{cases.map(item => {
          const isDiagram = Boolean(item.imageClassName?.includes('object-contain'));
          return (
            <article className="studio-purpose-case" key={item.id}>
              <Link className="studio-purpose-case-link" href={`/work/${item.id}`}>
                <div className={`studio-purpose-photo${isDiagram ? ' is-diagram' : ''}`}>
                  {item.image ? <Image src={item.image} alt={item.imageAlt ?? ''} fill sizes="(max-width: 768px) 92vw, 45vw" className={isDiagram ? 'object-contain' : 'object-cover'} /> : null}
                </div>
                <div className="studio-purpose-case-body">
                  <p className="studio-purpose-eyebrow">{item.role} · {item.year}</p>
                  <h3>{item.title}</h3>
                  <p>{item.heroSummary ?? item.summary}</p>
                  <span className="studio-direction-action">{zh ? '阅读经历' : 'Read the story'} <span aria-hidden="true">→</span></span>
                </div>
              </Link>
            </article>
          );
        })}</div>
      </div>
    </section>

    {/* Act III: Deep Tea Ink Showcase Band (Asymmetric Typographic Cards & Podcast) */}
    <section className="studio-purpose-writing-band" aria-labelledby="home-writing-title">
      <div className="studio-purpose-wrap">
        <header className="studio-purpose-heading is-inverse">
          <div>
            <p className="studio-purpose-kicker">{zh ? '代表作与播客' : 'Featured writing & podcast'}</p>
            <h2 id="home-writing-title">{zh ? '文章与播客' : 'Writing & podcast'}</h2>
          </div>
          <Link className="studio-purpose-link is-inverse" href="/blog">{zh ? '全部文章' : 'All writing'} <span aria-hidden="true">→</span></Link>
        </header>

        <div className="studio-purpose-editorial-grid">
          {leadNote ? (
            <Link className="studio-purpose-note-card is-lead" href={leadNote.href}>
              <div className="studio-purpose-note-top">
                {leadNote.meta ? <span className="studio-purpose-note-meta">{leadNote.meta}</span> : null}
                {leadNote.seriesLabel ? <span className="studio-purpose-series-tag">{leadNote.seriesLabel}</span> : null}
              </div>
              <h3>{leadNote.title}</h3>
              <p className="studio-purpose-note-summary">{leadNote.description}</p>
              <span className="studio-purpose-gold-link">{zh ? '阅读全文' : 'Read the article'} <span aria-hidden="true">→</span></span>
            </Link>
          ) : null}

          <div className="studio-purpose-editorial-stack">
            {secondaryNote ? (
              <Link className="studio-purpose-note-card" href={secondaryNote.href}>
                <div className="studio-purpose-note-top">
                  {secondaryNote.meta ? <span className="studio-purpose-note-meta">{secondaryNote.meta}</span> : null}
                  {secondaryNote.seriesLabel ? <span className="studio-purpose-series-tag">{secondaryNote.seriesLabel}</span> : null}
                </div>
                <h3>{secondaryNote.title}</h3>
                <p className="studio-purpose-note-summary">{secondaryNote.description}</p>
                <span className="studio-purpose-gold-link">{zh ? '阅读全文' : 'Read the article'} <span aria-hidden="true">→</span></span>
              </Link>
            ) : null}

            <Link className="studio-purpose-podcast-card" href="/podcast">
              <div className="studio-purpose-note-top">
                <span className="studio-purpose-podcast-tag">{zh ? '播客 · 小宇宙' : 'Podcast · Xiaoyuzhou'}</span>
              </div>
              <h3>{podcast.hero.title}</h3>
              <p className="studio-purpose-note-summary">{podcast.hero.subtitle}</p>
              <span className="studio-purpose-gold-link">{zh ? '了解播客' : 'Explore the podcast'} <span aria-hidden="true">→</span></span>
            </Link>
          </div>
        </div>
      </div>
    </section>

    {/* Act IV: Warm Xuan Paper Closing Invitation */}
    <section className="studio-purpose-closing-band" aria-labelledby="home-contact-title">
      <div className="studio-purpose-wrap">
        <div className="studio-purpose-closing">
          <div className="studio-purpose-closing-copy">
            <p className="studio-purpose-kicker">{zh ? '开始对话' : 'Start a conversation'}</p>
            <h2 id="home-contact-title">{zh ? '说说你遇到的问题' : 'Tell me what you’re working on'}</h2>
            <p>{zh ? '简单介绍你的团队和想解决的事。我们先确认是否适合合作，再商定咨询内容、形式和费用。' : 'Tell me about your team and the problem. We can see whether I can help, then agree on the scope, format, and fee.'}</p>
          </div>
          <ContactActions locale={locale} context="home-consulting" className="home-contact-actions" emailSubject={inquiry.emailSubject} emailBody={inquiry.emailBody} />
        </div>
      </div>
    </section>
  </div>;
}
