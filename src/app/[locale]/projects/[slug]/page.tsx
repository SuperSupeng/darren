import Image from 'next/image';
import { notFound } from 'next/navigation';
import JsonLd from '@/components/JsonLd';
import { Link } from '@/i18n/navigation';
import DirectoryBackLink from '../DirectoryBackLink';
import { isLocale } from '@/i18n/config';
import type { ProductId } from '@/lib/portfolio/directory-types';
import { getDirectory, productIds, townIds } from '@/lib/portfolio/directory';
import { createPageMetadata, productStructuredData } from '@/lib/seo';
import '@/components/spatial/work-directory.css';

export const dynamicParams = false;
export function generateStaticParams() {
  return productIds.map((slug) => ({ slug }));
}
type Props = { params: Promise<{ locale: string; slug: string }> };
async function loadProduct({ params }: Props) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const entries = getDirectory(locale);
  const entry = entries.find((item) => item.url && item.id === slug);
  if (!entry) notFound();
  const id = productIds.find(id => id === slug);
  if (!id) notFound();
  return { locale, entry, id, related: entries.find((item) => item.id === entry.related) };
}
// Keep the name on the page. Give search and shared links enough context
// to distinguish products with the same name in both languages.
const productTopics: Record<ProductId, { zh: string; en: string }> = {
  globaltechevents: { zh: '全球科技活动日历', en: 'Global tech event calendar' },
  aisleping: { zh: '在像素小镇逛 CES 2027', en: 'Pixel town expo guide' },
  mushenzhen: { zh: '活动结束后还能逛的项目展', en: 'An online showcase for community projects' },
  poptown: { zh: '在像素小镇里交朋友', en: 'A social pixel town' },
  guanmu: { zh: '拆解山西大云院弥陀殿的木构', en: 'Explore the timber structure of Dayun Temple' },
  'datawhale-aix-events': { zh: 'AI 社区活动日历', en: 'Community calendar for local AI events' },
};

export async function generateMetadata(props: Props) {
  const { entry, locale, id } = await loadProduct(props);
  const image = entry.image.endsWith('.svg')
    ? {}
    : { image: entry.image, imageAlt: entry.alt, imageWidth: entry.width, imageHeight: entry.height };
  return createPageMetadata({ locale, path: entry.path, title: entry.name + ' · ' + productTopics[id][locale], description: entry.intro, ...image });
}
export default async function ProductPage(props: Props) {
  const { entry, locale, related } = await loadProduct(props);
  const zh = locale === 'zh';
  const town = townIds.find((id) => id === entry.id);
  const back = town ? '/projects#towns-' + town : '/projects#product-' + entry.id;
  return (
    <>
      <JsonLd data={productStructuredData(entry, locale)} />
      <main id="main-content" tabIndex={-1} className="folio">
        <article className="product-story">
          <DirectoryBackLink className="back" href={back}>
            ← {zh ? '作品与实践' : 'All work'}
          </DirectoryBackLink>
          <header>
            <h1>{entry.name}</h1>
            <p>
              {entry.role} · {entry.date}
            </p>
          </header>
          <div className="story-layout">
            <figure>
              <Image
                src={entry.image}
                alt={entry.alt}
                width={entry.width}
                height={entry.height}
                loading="eager"
                sizes="(max-width:800px) 90vw,50vw"
              />
            </figure>
            <div>
              {entry.text.map((p) => (
                <p key={p}>{p}</p>
              ))}
              <p className="note">{entry.result}</p>
              <div className="actions">
                <a className="cta" target="_blank" rel="noopener noreferrer" href={entry.url}>
                  {entry.action} <span aria-hidden="true">↗</span>
                </a>
              </div>
            </div>
          </div>
          <div className="footer">
            {related && (
              <Link href={related.path}>
                <p>{zh ? '相关作品' : 'Related work'}</p>
                <h2>{related.name} →</h2>
              </Link>
            )}
            <Link className="line" href="/collaborate">
              {zh ? '与我合作' : 'Work with me'} →
            </Link>
          </div>
        </article>
      </main>
    </>
  );
}
