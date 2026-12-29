import 'server-only';

import Image from 'next/image';
import Signature from '../spatial/Signature';
import { Link } from '@/i18n/navigation';
import ContactActions from '@/components/ContactActions';
import { consultingCopy } from '@/lib/consulting-copy';
import { getConsultingInquiry } from '@/lib/contact';
import { getStudioContent } from '@/lib/studio-content';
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

function ProjectArt({ item }: { item: StudioItem }) {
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
  const consulting = zh ? consultingCopy.zh : consultingCopy.en;
  const inquiry = getConsultingInquiry(locale);
  const { notes, work } = getStudioContent(locale);
  const { podcast, home } = getSiteContent(locale);

  return <div className="studio-purpose">
    <section className="field-projects" aria-labelledby="home-practice-title">
      <ProjectWindow />
      <Chapter id="home-practice-title" label="02 / Selected work" title={zh ? '我做过的项目' : 'Projects'}
        href="/projects" action={zh ? '全部案例与产品' : 'All work & products'} />
      <div className="studio-projects">
        <div className="studio-reel">
          <div className="studio-reel-shots" aria-hidden="true">
            {work.map(item => <Link key={item.id} className="studio-shot" href={item.href} tabIndex={-1}>
              <ProjectArt item={item} />
            </Link>)}
          </div>
          <Postmark />
          <nav className="studio-reel-index" aria-label={zh ? '选择项目' : 'Select project'}>
            {work.map((item, i) => <a href={`#project-${item.id}`} key={item.id} aria-label={item.title}>
              {String(i + 1).padStart(2, '0')}
            </a>)}
          </nav>
        </div>
        <div className="studio-purpose-cases">
          {work.map((item, i) => <Link className="studio-purpose-case" id={`project-${item.id}`} key={item.id} href={item.href}>
            <ProjectArt item={item} />
            <div className="studio-project-caption">
              <p><span className="studio-case-number">{String(i + 1).padStart(2, '0')} &nbsp; / &nbsp; </span>{item.meta}</p>
              <h3>{item.title}<Arrow /></h3>
              <p>{item.description}</p>
            </div>
          </Link>)}
        </div>
      </div>
    </section>
    <section className="field-journal" aria-labelledby="home-writing-title">
      <Chapter id="home-writing-title" label="03 / Journal" title={zh ? '文章与播客' : 'Writing & podcast'}
        href="/blog" action={zh ? '全部文章' : 'All writing'} />
      <div className="studio-journal">
        <div className="studio-purpose-note-list">
          {notes.map(item => <Link className="studio-purpose-note" key={item.id} href={item.href}>
            <div className="studio-purpose-photo"><Image src={item.image} alt="" fill sizes="(max-width: 600px) 85px, 148px" /></div>
            <div><p>{item.seriesLabel && <>{item.seriesLabel} · </>}{item.meta}</p><h3>{item.title}</h3></div>
          </Link>)}
        </div>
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
            <p>{podcast.hero.subtitle}</p>
          </div>
        </Link>
      </div>
    </section>
    <section aria-labelledby="home-consulting-title">
      <Chapter id="home-consulting-title" label="04 / Consulting" title={zh ? '有个问题想聊聊？' : 'Bring a question'}
        href="/consulting" action={zh ? '了解付费咨询' : 'Consulting'} />
      <div className="studio-purpose-consulting">
        <div className="studio-inquiry">
          <p>{home.detail}</p>
          <ContactActions locale={locale} context="home-consulting" className="home-contact-actions"
            emailSubject={inquiry.emailSubject} emailBody={inquiry.emailBody} />
          <div className="studio-mail" aria-hidden="true">
            <div className="mail-back"><div className="mail-flap" />
              <div className="mail-letter"><Signature /><i /></div>
              <div className="mail-fold" />
            </div>
          </div>
        </div>
        <div className="studio-purpose-services">
          {consulting.directions.map((item, index) => <Link href={`/consulting#${item.id}`} key={item.id}>
            <TopicArt index={index} /><div><h3>{item.title}</h3><p>{item.question}</p></div><Arrow />
          </Link>)}
        </div>
      </div>
    </section>
  </div>;
}
