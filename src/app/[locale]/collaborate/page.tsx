import type { ReactNode } from 'react';
import ContactActions from '@/components/ContactActions';
import JsonLd from '@/components/JsonLd';
import { Link } from '@/i18n/navigation';
import { getCollaborationCopy } from '@/lib/collaboration-copy';
import { collaborationStructuredData, createPageMetadata } from '@/lib/seo';
import { collaborateHref, contactEmail } from '@/lib/site-config';
import PaperBoats from './PaperBoats';
import '@/components/spatial/interiors.css';
import './partnership.css';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const { title, description } = getCollaborationCopy(locale);
  return createPageMetadata({ locale, path: collaborateHref, title, description });
}

function Paragraphs({ lines }: { lines: string[] }) {
  return lines.map(line => <p key={line}>{line}</p>);
}

function Points({ items }: { items: string[] }) {
  return <ul>{items.map(item => <li key={item}>{item}</li>)}</ul>;
}

function FurtherReading({ href, children }: { href: string; children: string }) {
  return <Link href={href} className="partner-link">{children}<span aria-hidden="true">→</span></Link>;
}

type ChapterProps = {
  id: string;
  label: string;
  title: string;
  shortcuts?: [string, string][];
  children: ReactNode;
};

function Chapter({ id, label, title, shortcuts, children }: ChapterProps) {
  return <section id={id} aria-labelledby={id + '-title'} className="partner-chapter">
    <header>
      <span className="partner-label" lang="en">{label}</span>
      <h2 id={id + '-title'}>{title}</h2>
      {shortcuts && <nav aria-labelledby={id + '-title'}>
        {shortcuts.map(([section, text]) =>
          <Link href={'#' + section} key={section}>{text}<span aria-hidden="true">↓</span></Link>)}
      </nav>}
    </header>
    <div className="partner-prose">{children}</div>
  </section>;
}

export default async function CollaboratePage({ params }: Props) {
  const { locale } = await params;
  const zh = locale === 'zh';
  const copy = getCollaborationCopy(locale);
  const { ventures, consulting, speaking, contact } = copy;

  return <>
    <JsonLd data={collaborationStructuredData(locale)} />
    <main id="main-content" tabIndex={-1} className="interior-page partnership">
      <header className="partner-hero">
        <div className="partner-title">
          {zh && <span className="partner-label" lang="en">Work with me</span>}
          <h1>{copy.title}</h1>
          <p>{copy.opening}</p>
        </div>
        <div className="partner-intro">
          <div className="partner-pathways">
            <p>{copy.lead}</p>
            <nav aria-label={copy.pathways}>
              <Link href="#ventures">{copy.links[0]}<span aria-hidden="true">↓</span></Link>
              <Link href="#consulting">{copy.links[1]}<span aria-hidden="true">↓</span></Link>
            </nav>
          </div>
        </div>
        <PaperBoats />
        <div className="partner-letter">
          <Paragraphs lines={copy.intro}/>
        </div>
      </header>

      <Chapter id="ventures" title={ventures.title} label={zh ? '01 / Venture Building & Partnerships' : '01 / Venture building'}
        shortcuts={[[ 'venture-areas', ventures.focus ], [ 'role', ventures.role ], [ 'first-project', ventures.start ]]}>
        <div className="partner-questions"><Paragraphs lines={ventures.questions} /></div>
        <p>{ventures.intro}</p>
        <h3 id="venture-areas">{ventures.focus}</h3>
        {ventures.areas.map(item => <div key={item.title} className="partner-entry">
          <h4>{item.title}</h4>
          <Paragraphs lines={item.paragraphs} />
        </div>)}
        <h3 id="role">{ventures.role}</h3>
        <Paragraphs lines={ventures.contribution} />
        <h3 id="first-project">{ventures.start}</h3>
        <Paragraphs lines={ventures.firstSteps} />
        <div className="partner-actions">
          <ContactActions locale={locale} context="venture-partnership" emailLabel={ventures.action} emailSubject={ventures.subject} />
          <FurtherReading href="/projects">{ventures.work}</FurtherReading>
        </div>
      </Chapter>

      <Chapter id="consulting" title={consulting.title} label={zh ? '02 / Consulting & Advisory' : '02 / Advisory'}
        shortcuts={[[ 'formats', consulting.approach ], [ 'inquiry', consulting.inquiry ]]}>
        <Paragraphs lines={consulting.intro} />
        {consulting.topics.map((item, index) => <section className="partner-topic" key={item.title}>
          {zh && <span className="partner-label" lang="en">{['AI & Organizations', 'AI Applications & Business Innovation', 'Product & Go-to-Market'][index]}</span>}
          <h3>{item.title}</h3>
          <Paragraphs lines={item.paragraphs} />
          <Points items={item.points} />
        </section>)}
        <h3 id="formats">{consulting.approach}</h3>
        {consulting.formats.map((item, index) => <div className="partner-entry" key={item.title}>
          <h4>{item.title}{zh && <span lang="en">{['Consultation', 'Training & Workshops', 'Advisory'][index]}</span>}</h4>
          <Paragraphs lines={item.paragraphs} />
        </div>)}
        <div id="inquiry" className="partner-actions">
          <p>{consulting.terms}</p>
          <FurtherReading href="/consulting">{consulting.details}</FurtherReading>
          <ContactActions locale={locale} context="collaborate-consulting" emailLabel={consulting.action} emailSubject={consulting.subject} />
        </div>
      </Chapter>

      <Chapter id="speaking" title={speaking.title} label={zh ? '03 / Speaking & Exchange' : '03 / Speaking'}>
        <Paragraphs lines={speaking.intro} />
        <Points items={speaking.topics} />
        <p>{speaking.visits}</p>
        <FurtherReading href="/services">{speaking.details}</FurtherReading>
      </Chapter>

      <Chapter id="contact" title={contact.title} label={zh ? 'Get in touch' : 'Darren Su'}>
        <Paragraphs lines={contact.paragraphs} />
        <div className="partner-actions">
          <ContactActions locale={locale} context="collaborate-letter" emailLabel={contact.action} />
          <span className="partner-address">{contactEmail}</span>
        </div>
      </Chapter>
    </main>
  </>;
}
