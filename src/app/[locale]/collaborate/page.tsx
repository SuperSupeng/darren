import JsonLd from '@/components/JsonLd';
import ContactActions from '@/components/ContactActions';
import { CollectionHero, CollectionHeading } from '@/components/spatial/Collections';
import { Link } from '@/i18n/navigation';
import { collaborationStructuredData, createPageMetadata } from '@/lib/seo';
import { getSiteContent } from '@/lib/siteContent';
import { collaborateHref } from '@/lib/site-config';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const { collaboration } = getSiteContent(locale).home;
  return createPageMetadata({
    locale,
    path: collaborateHref,
    title: collaboration.title,
    description: collaboration.intro,
  });
}

export default async function CollaboratePage({ params }: Props) {
  const { locale } = await params;
  const zh = locale === 'zh';
  const { collaboration } = getSiteContent(locale).home;

  return <main id="main-content" tabIndex={-1} className="collection-page collection-work">
    <JsonLd data={collaborationStructuredData(locale)} />
    <div className="collection-container">
      <CollectionHero zone="work" title={collaboration.title} lead={collaboration.intro}>
        <div className="collection-collaborate-actions">
          <a className="collection-text-link" href="#consulting">{collaboration.consulting} ↓</a>
          <a className="collection-text-link" href="#ventures">{collaboration.ventures} ↓</a>
        </div>
      </CollectionHero>
      <section id="consulting" className="collection-section" aria-labelledby="advisory-title">
        <CollectionHeading id="advisory-title" title={collaboration.consulting} description={collaboration.advice} />
        <div className="collection-collaborate-actions">
          <Link className="collection-text-link" href="/consulting">{zh ? '了解咨询方式' : 'How consulting works'} ↗</Link>
          <Link className="collection-text-link" href="/services">{zh ? '邀请演讲或工作坊' : 'Invite me to speak or lead a workshop'} ↗</Link>
        </div>
      </section>
      <section id="ventures" className="collection-section collection-collaborate" aria-labelledby="ventures-title">
        <CollectionHeading id="ventures-title" title={collaboration.ventures} description={collaboration.partnership} />
        <p className="collection-description">{zh
          ? '如果你正在开发一款产品，或考虑在公司内部孵化新业务，欢迎来信。可以从你想服务的客户、已经做过的尝试，以及希望我参与的部分谈起。'
          : 'If you’re building a product or starting a new venture within your company, tell me about your customers, what you’ve tried, and where you’d like me to get involved.'}</p>
        <div className="collection-collaborate-actions">
          <ContactActions locale={locale} context="venture-partnership" />
          <Link className="collection-text-link" href="/projects">{zh ? '查看作品与实践' : 'Explore my work'} ↗</Link>
        </div>
      </section>
    </div>
  </main>;
}
