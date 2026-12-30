import type { ReactNode } from 'react';
import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import AboutParagraph from '@/components/AboutParagraph';
import OrganizationIntro from '@/components/OrganizationIntro';
import '@/styles/organization-card.css';
import ProfileRoles from '@/components/ProfileRoles';
import ContactActions from '@/components/ContactActions';
import JsonLd from '@/components/JsonLd';
import { PortraitArt } from '@/components/studio/PaperArt';
import PersonalNote from './PersonalNote';
import { getAboutCopy, getAboutInlineLinks, type AboutInlineLink } from '@/lib/about';
import { collaborateHref, getAboutRoles } from '@/lib/site-config';
import { aboutStructuredData, createPageMetadata, getPageKeywords } from '@/lib/seo';
import '@/components/studio/field-notes.css';
import '@/components/spatial/interiors.css';
import '@/components/spatial/about-reading.css';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'about' });
  return createPageMetadata({
    locale,
    path: '/about',
    title: t('meta.title'),
    description: getAboutCopy(locale).description,
    keywords: getPageKeywords(locale, 'about'),
  });
}

function Paragraphs({ lines, links, lead }: {
  lines: string[]; links?: readonly AboutInlineLink[]; lead?: boolean;
}) {
  return lines.map((text, i) => <AboutParagraph key={text} text={text} links={links}
    className={lead && i === 0 ? 'about-reading-lead' : undefined} />);
}

function Chapter({ id, label, title, children }: {
  id: string; label: string; title: string; children: ReactNode;
}) {
  const titleId = `about-${id}-title`;
  return <section className={`about-reading-chapter about-reading-${id}`} id={id} aria-labelledby={titleId}>
    <header>
      <span className="about-caption" lang="en">{label}</span>
      <h2 id={titleId}>{title}</h2>
    </header>
    <div className="about-reading-prose">{children}</div>
  </section>;
}

function ReadMore({ href, children }: { href: string; children: string }) {
  return <Link href={href} className="about-reading-link">{children}<span aria-hidden="true">↗</span></Link>;
}

export default async function AboutPage({ params }: Props) {
  const { locale } = await params;
  const copy = getAboutCopy(locale);
  const links = getAboutInlineLinks(locale);
  return <>
    <JsonLd data={aboutStructuredData(locale)} />
    <main id="main-content" tabIndex={-1} className="interior-page about-reading">
      <header className="about-reading-hero">
        <div className="about-reading-intro">
          <span className="about-caption" lang="en">About me</span>
          <h1>{copy.title}</h1>
          <OrganizationIntro text={copy.intro[0]} locale={locale} />
          <Paragraphs lines={copy.intro.slice(1)} />
          <ProfileRoles roles={getAboutRoles(locale)} />
        </div>
        <div className="about-reading-stage">
          <figure className="studio-portrait"><PortraitArt eager /></figure>
          <nav className="about-route" aria-label={locale==='zh'?'阅读章节':'Chapters'}>
            {['engineering','community','making','life'].map((id,i)=>
              <Link key={id} href={'#'+id}><i aria-hidden="true">0{i+1}</i>
                {(locale==='zh'?['技术','社区','创业','生活']:['Tech','Community','Startups','Life'])[i]}
              </Link>)}
          </nav>
        </div>
      </header>

      <div className="about-reading-body">
        <Chapter id="engineering" label="Technology" title={copy.engineeringTitle}>
          <Paragraphs lines={copy.engineering} lead />
        </Chapter>

        <Chapter id="community" label="Community & organization" title={copy.communityTitle}>
          <figure className="about-field-photo">
            <Image src="/images/work/aix-creation-festival.jpg" alt="" width={660} height={428} sizes="(max-width:760px) 88vw, 45vw" />
            <figcaption>{locale==='zh'?'AI+X 创造节':'AI+X Creation Festival'}</figcaption>
          </figure>
          <Paragraphs lines={copy.community} lead />
          <blockquote className="about-reading-reflection">{copy.communityReflection}</blockquote>
          <Paragraphs lines={copy.communityStory} />
          <div className="about-reading-links">
            <ReadMore href="/work/datawhale-city-ecosystem">{copy.communityLink}</ReadMore>
            <ReadMore href="/work/aix-creation-festival">{copy.festivalLink}</ReadMore>
          </div>
          <h3>{copy.worldTitle}</h3>
          <Paragraphs lines={copy.world} links={links.community} />
          <ReadMore href="/blog/superai-china-ecosystem-visit">{copy.visitLink}</ReadMore>
        </Chapter>

        <Chapter id="making" label="Entrepreneurship" title={copy.makingTitle}>
          <Paragraphs lines={copy.making} links={links.making} lead />
          <h3>{copy.organizationTitle}</h3>
          <Paragraphs lines={copy.organization} links={links.making} />
          <blockquote className="about-reading-reflection">
            {copy.questions.map(line => <span key={line}>{line}</span>)}
          </blockquote>
          <Paragraphs lines={copy.podcast} />
          <div className="about-reading-links">
            <ReadMore href="/blog/managing-31-ai-employees">{copy.agentLink}</ReadMore>
            <ReadMore href="/podcast">{copy.podcastLink}</ReadMore>
          </div>
        </Chapter>

        <Chapter id="life" label="Beyond work" title={copy.lifeTitle}>
          <Paragraphs lines={copy.life} lead />
          <h3>{copy.educationTitle}</h3>
          <Paragraphs lines={copy.education} />
          <h3>{copy.retreatTitle}</h3>
          <figure className="about-reading-photo">
            <div><Image src="/blog/zongtong-retreat/temple.jpg" alt={copy.lifeImageAlt} fill
              sizes="(max-width: 600px) 86vw, 300px" className="object-cover" /></div>
            <figcaption>{copy.lifeImageCaption}</figcaption>
          </figure>
          <Paragraphs lines={copy.retreat} />
          <ReadMore href="/blog/zongtong-temple-retreat">{copy.lifeLink}</ReadMore>
        </Chapter>
      </div>

      <PersonalNote locale={locale} />

      <section className="about-reading-contact" id="contact" aria-labelledby="about-contact-title">
        <header>
          <span className="about-caption" lang="en">Get in touch</span>
          <h2 id="about-contact-title">{copy.contactTitle}</h2>
        </header>
        <div>
          <Paragraphs lines={copy.contactBody} />
          <div className="about-reading-links">
            <ContactActions locale={locale} context="about-reading" className="about-reading-contact-actions"
              emailLabel={locale === 'zh' ? '给我写信' : 'Email me'} />
            <ReadMore href={collaborateHref}>{copy.servicesLink}</ReadMore>
          </div>
        </div>
      </section>
    </main>
  </>;
}
