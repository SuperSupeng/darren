import { notFound } from 'next/navigation';
import ContactActions from '@/components/ContactActions';
import JsonLd from '@/components/JsonLd';
import { ChapterArt } from '@/components/spatial/ChapterArt';
import { Link } from '@/i18n/navigation';
import { isLocale } from '@/i18n/config';
import { consultingCopy, consultingPracticeId } from '@/lib/consulting-copy';
import { getConsultingInquiry } from '@/lib/contact';
import { consultingStructuredData, createPageMetadata } from '@/lib/seo';
import { collaborateHref, contactEmail } from '@/lib/site-config';
import { FocusArt, WorkshopMap } from './ConsultingArt';
import '@/components/spatial/interiors.css';
import '@/components/spatial/consulting-reading.css';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const copy = consultingCopy[locale];
  return createPageMetadata({
    locale, path: '/consulting', title: copy.page.title, description: copy.page.description,
    keywords: [...copy.directions.map(d => d.title), ...copy.formats.map(f => f.title), 'Darren Su'],
  });
}

function Inquiry({ locale, topic, label, primary = false }: {
  locale: string; topic?: string; label: string; primary?: boolean;
}) {
  return <a className={primary ? 'advice-button' : 'advice-link'} href={getConsultingInquiry(locale, topic).href}>
    {label}<span aria-hidden="true">↗</span>
  </a>;
}

export default async function ConsultingPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const zh = locale === 'zh';
  const { page, directions, formats, workshop } = consultingCopy[locale];
  const inquiry = getConsultingInquiry(locale);
  return <>
    <JsonLd data={consultingStructuredData(locale)} />
    <main id="main-content" tabIndex={-1} className="interior-page consulting-reading">
      <header className="consulting-reading-intro">
        <div className="advice-opening">
        {zh && <span className="advice-caption" lang="en">Consulting &amp; Advisory</span>}
        <h1>{page.title}</h1>
        <p>{page.opening}</p>
        <p>{page.intro}</p>
        <div className="advice-actions">
          <Inquiry locale={locale} label={page.book} primary />
          <Link className="advice-link" href="#formats">{page.fees}<span aria-hidden="true">↓</span></Link>
        </div>
        </div>
        <nav className="advice-menu" aria-label={page.formats}>
          <ChapterArt kind="consulting" />
          {formats.map((item,i) => <Link href={'#'+item.id} key={item.id}>
            <i aria-hidden="true">0{i+1}</i><span>{item.title}</span>
            <small>{item.price}</small><b aria-hidden="true">↓</b>
          </Link>)}
        </nav>
      </header>

      <section className="advice-topics" aria-labelledby="topics-title">
        {zh && <span className="advice-caption" lang="en">Areas of expertise</span>}
        <h2 id="topics-title">{page.focus}</h2>
        <div className="advice-fields">
          {directions.map(item => <article key={item.id} id={item.id} className="consulting-direction">
            <FocusArt kind={item.id} />
            <h3>{item.title}</h3>
            <p>{item.body}</p>
            {item.id === 'ai-organization' && <Link href={'/work/' + consultingPracticeId} className="advice-link">
              {zh ? '31 个 AI Agent 的实践' : 'My experiment with 31 AI agents'}<span aria-hidden="true">→</span>
            </Link>}
          </article>)}
        </div>
      </section>

      <section id="formats" className="advice-formats" aria-labelledby="formats-title">
        {zh && <span className="advice-caption" lang="en">Ways to work together</span>}
        <h2 id="formats-title">{page.formats}</h2>
        <ol>
          {formats.map((item, index) => <li key={item.id} id={item.id}>
            <h3><span aria-hidden="true">0{index + 1}</span>{item.title}</h3>
            <div>
              <p>{item.body}</p>
              {'note' in item && <p className="advice-note">{item.note}</p>}
            </div>
            <div className="advice-rate">
              <strong>{item.price}</strong>
              {item.id === 'innovation'
                ? <Link href="#workshop" className="advice-link">{item.action}<span aria-hidden="true">↓</span></Link>
                : <Inquiry locale={locale} topic={item.title} label={item.action} />}
            </div>
          </li>)}
        </ol>
      </section>

      <section id="workshop" className="advice-workshop" aria-labelledby="workshop-title">
        <header>
          {zh && <span className="advice-caption" lang="en">AI &amp; Business Innovation Workshop</span>}
          <h2 id="workshop-title">{workshop.title}</h2>
          <p className="workshop-question">{workshop.question}</p>
          <p>{workshop.intro}</p>
          <WorkshopMap />
        </header>
        <div className="workshop-plan">
          <h3 id="consulting-approach-title">{workshop.process}</h3>
          <ol>
            {workshop.steps.map((step, i) => <li className="workshop-step" key={step.title}>
              <span aria-hidden="true">0{i+1}</span>
              <h4>{step.title}</h4><p>{step.body}</p>
            </li>)}
          </ol>
          <div className="workshop-outcome">
            <h3>{workshop.results}</h3>
            <ul>{workshop.deliverables.map(text => <li key={text}>{text}</li>)}</ul>
            <Inquiry locale={locale} topic={workshop.title} label={workshop.action} primary />
          </div>
        </div>
      </section>

      <section id="contact" className="advice-contact" aria-labelledby="contact-title">
        <div>
          {zh && <span className="advice-caption" lang="en">Get in touch</span>}
          <h2 id="contact-title">{page.contactTitle}</h2>
          <span className="advice-address">{contactEmail}</span>
        </div>
        <div>
          <p>{page.invitation}</p>
          <p>{page.contact}</p>
          <p>{page.reply}</p>
          <ContactActions locale={locale} context="consulting" className="advice-actions" emailLabel={page.book}
            emailSubject={inquiry.emailSubject} emailBody={inquiry.emailBody} />
          <aside>
            <p>{page.together}</p>
            <Link className="advice-link" href={collaborateHref + '#ventures'}>{page.ventures}<span aria-hidden="true">→</span></Link>
          </aside>
        </div>
      </section>
    </main>
  </>;
}
