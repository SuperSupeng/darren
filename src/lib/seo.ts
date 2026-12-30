import { absoluteLocalizedUrl, hasMarkdown, languageLinks, localizedPath } from './public-urls';
export { absoluteLocalizedUrl, localizedPath } from './public-urls';
import { talkRecords } from './talk-records';
import { getDirectory, type Entry } from './portfolio/directory';
import { consultingCopy, consultingFees } from './consulting-copy';
import { getAboutCopy } from './about';
import { getCollaborationCopy } from './collaboration-copy';
import type { Metadata } from 'next';
import { defaultLocale, isLocale, locales, type Locale } from '@/i18n/config';
import { getPostsBySeries, type BlogPost } from '@/lib/blog';
import { getSeriesCopy, seriesMetaDescription, type SeriesSlug } from '@/lib/series';
import { getPortfolio, type PortfolioWork } from '@/lib/portfolio';
import { getSiteContent } from '@/lib/siteContent';
import {
  collaborateHref,
  contactEmail,
  getPersonJobTitle,
  getPersonOccupations,
  personAffiliations,
  personAlternateNames,
  personName,
  personSameAs,
  rssPath,
  siteUrl,
} from '@/lib/site-config';
export { siteUrl } from '@/lib/site-config';

type KeywordGroup = 'home' | 'services' | 'work' | 'blog' | 'about';

const pageKeywords: Record<Locale, Record<KeywordGroup, string[]>> = {
  en: {
    home: [
      'Darren Su',
      'Co-founder, AGI Villa',
      'Head of City Ecosystem, Datawhale',
      'n8n Ambassador',
      'Re:Organize',
      'AI agents and automation',
      'China AI ecosystem',
      'China developer community',
      'multi-agent organization',
      'AGI Villa',
      'Datawhale',
      'GlobalTechEvents',
    ],
    services: [
      'China AI field visits & events for global investors and founders',
      'AI talks and workshops',
    ],
    work: [
      'AI developer ecosystem case studies',
      'China developer community programs',
      'developer community workshop',
      'global AI ecosystem partnership',
      'WAIC side event',
      'Datawhale city ecosystem',
    ],
    blog: [
      'Re:Organize podcast',
      'AI agent writing',
      'developer ecosystems',
      'multi-agent organization',
      'product building',
      'global tech ecosystem',
    ],
    about: [
      'Darren Su',
      '苏鹏',
      'AGI Villa',
      'Datawhale',
      'Co-founder, AGI Villa',
      'GlobalTechEvents',
      'Head of City Ecosystem, Datawhale',
      'n8n Ambassador',
      'Re:Organize',
      '《重新组织》',
      'global AI communities',
      'multi-agent organization',
    ],
  },
  zh: {
    home: [
      '苏鹏',
      'Darren Su',
      'AGI Villa 联合创始人',
      'Datawhale 城市生态负责人',
      'n8n Ambassador',
      '《重新组织》',
      'Re:Organize',
      'Agent 与自动化',
      '多 Agent 数字组织',
      'AGI Villa',
      'Datawhale',
      'GlobalTechEvents',
    ],
    services: [
      'AI 讲座与工作坊',
      '带海外投资人和创始人了解、走访中国 AI，一起办活动',
    ],
    work: [
      'AI 生态项目案例',
      '开发者社区活动',
      '多城市联动活动',
      '全球科技生态合作',
      'WAIC 官方夜场',
      'Datawhale 城市生态',
    ],
    blog: [
      '重新组织播客',
      'AI Agent 文章',
      '多 Agent 数字组织',
      '产品创造',
      '开发者生态',
      '长期做事',
      '全球科技生态',
    ],
    about: [
      'Darren Su',
      '苏鹏',
      'AGI Villa',
      'Datawhale',
      'AGI Villa 联合创始人',
      'GlobalTechEvents',
      'Datawhale 城市生态负责人',
      'n8n Ambassador',
      '《重新组织》',
      'Re:Organize',
      '全球 AI 社区',
      '多 Agent 数字组织',
    ],
  },
};

const openGraphLocales: Record<Locale, string> = {
  en: 'en_US',
  zh: 'zh_CN',
};

export function buildAlternates(
  locale: string,
  path = '/',
  availableLocales: readonly string[] = locales
): NonNullable<Metadata['alternates']> {
  const languages = languageLinks(path, availableLocales);

  return {
    canonical: localizedPath(locale, path),
    languages,
    types: {
      'application/rss+xml': `${siteUrl}${rssPath}`,
      ...(hasMarkdown(path)
        ? { 'text/markdown': absoluteLocalizedUrl(locale, `${path}/source.md`) }
        : {}),
    },
  };
}

export function getPageKeywords(locale: string, group: KeywordGroup) {
  const safeLocale = isLocale(locale) ? locale : defaultLocale;
  return pageKeywords[safeLocale][group];
}

// Search-document fields. Pages without them keep the visible title, summary, and keyword list.
export function getBlogPageMetadata(post: BlogPost) {
  return {
    title: post.seoTitle ?? post.title,
    description: post.seoDescription ?? post.description,
    keywords: [...post.tags, ...(post.seoKeywords ?? []), 'Darren Su', 'writing'],
  };
}

export function getWorkPageMetadata(work: PortfolioWork, locale: string) {
  return {
    title: work.seoTitle ?? work.title,
    description: work.seoDescription ?? work.summary,
    keywords: work.seoKeywords ?? [...getPageKeywords(locale, 'work'), work.title, work.location],
  };
}

export function getProjectsPageKeywords(locale: string) {
  const safeLocale = isLocale(locale) ? locale : defaultLocale;
  const additions = safeLocale === 'zh'
    ? ['AI 原生工作系统', '多 Agent 系统']
    : ['AI-native work system', 'multi-agent system'];
  return [...getPageKeywords(safeLocale, 'work'), 'GlobalTechEvents', 'Datawhale AI+X Events', '观木', 'AislePing', 'CES 2027', 'muShenzhen AI Town', 'PopTown', ...additions];
}

const areaServed = ['China'];

function isSiteAuthor(name: string) {
  return name === personName || name === '苏鹏' || name === 'Darren' || name === 'Darren Su / 苏鹏';
}

export function createPageMetadata({
  locale,
  path = '/',
  title,
  description,
  keywords = [],
  image = '/og-image-v2.png',
  imageWidth = 1200,
  imageHeight = 630,
  imageAlt,
  availableLocales = locales,
  openGraphType = 'website',
  publishedTime,
  modifiedTime,
  authors = [personName],
}: {
  locale: string;
  path?: string;
  title: string;
  description: string;
  keywords?: string[];
  image?: string;
  imageWidth?: number;
  imageHeight?: number;
  imageAlt?: string;
  availableLocales?: readonly string[];
  openGraphType?: 'website' | 'article';
  publishedTime?: string;
  modifiedTime?: string;
  authors?: string[];
}): Metadata {
  const site = getSiteContent(locale);
  const commonOpenGraph = {
    locale: openGraphLocales[locale as Locale] ?? locale,
    alternateLocale: availableLocales.filter(isLocale).filter(lang => lang !== locale).map(lang => openGraphLocales[lang]),
    url: localizedPath(locale, path),
    siteName: 'Darren Su',
    title,
    description,
    images: [
      {
        url: image,
        width: imageWidth,
        height: imageHeight,
        alt: imageAlt ?? site.seo.ogImageAlt,
      },
    ],
  };

  return {
    title,
    description,
    keywords,
    authors: authors.map((name) => ({ name, ...(isSiteAuthor(name) ? { url: siteUrl } : {}) })),
    creator: authors.join(', '),
    metadataBase: new URL(siteUrl),
    alternates: buildAlternates(locale, path, availableLocales),
    openGraph:
      openGraphType === 'article'
        ? {
            ...commonOpenGraph,
            type: 'article',
            ...(publishedTime ? { publishedTime } : {}),
            ...(modifiedTime ? { modifiedTime } : {}),
            authors: authors.map((name) => isSiteAuthor(name) ? `${siteUrl}/${locale}/about` : name),
          }
        : {
            ...commonOpenGraph,
            type: 'website',
          },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      creator: '@zenshipai',
      images: [image],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
  };
}

function personNode(locale: string) {
  const site = getSiteContent(locale);

  return {
    '@type': 'Person',
    '@id': `${siteUrl}/#person`,
    name: personName,
    alternateName: [...personAlternateNames],
    url: absoluteLocalizedUrl(locale, '/about'),
    mainEntityOfPage: `${absoluteLocalizedUrl(locale, '/about')}#profile`,
    image: `${siteUrl}/photo.jpg`,
    email: contactEmail,
    jobTitle: getPersonJobTitle(locale),
    homeLocation: {
      '@type': 'City',
      name: locale === 'zh' ? '杭州' : 'Hangzhou',
    },
    affiliation: personAffiliations.map((name) => ({ '@type': 'Organization', name })),
    worksFor: {
      '@type': 'Organization',
      name: 'Datawhale',
    },
    hasOccupation: getPersonOccupations(locale).map((name) => ({
      '@type': 'Occupation',
      name,
    })),
    sameAs: [...personSameAs],
    knowsAbout: site.seo.home.knowsAbout,
    knowsLanguage: ['zh-CN', 'en'],
  };
}

function breadcrumbNode(locale: string, path: string, name: string) {
  const homeName = locale === 'zh' ? '首页' : 'Home';
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: homeName,
        item: absoluteLocalizedUrl(locale),
      },
      {
        '@type': 'ListItem',
        position: 2,
        name,
        item: absoluteLocalizedUrl(locale, path),
      },
    ],
  };
}

export function homeStructuredData(locale: string) {
  const site = getSiteContent(locale);
  const url = absoluteLocalizedUrl(locale);

  return {
    '@context': 'https://schema.org',
    '@graph': [
      personNode(locale),
      {
        '@type': 'WebSite',
        '@id': `${siteUrl}/#website`,
        name: 'Darren Su',
        alternateName: 'Darren Su / 苏鹏',
        url: siteUrl,
        inLanguage: ['en', 'zh-CN'],
        publisher: { '@id': `${siteUrl}/#person` },
      },
      {
        '@type': 'WebPage',
        '@id': `${url}#webpage`,
        url,
        name: 'Darren Su / 苏鹏',
        inLanguage: locale === 'zh' ? 'zh-CN' : 'en',
        isPartOf: { '@id': `${siteUrl}/#website` },
        mainEntity: { '@id': `${siteUrl}/#person` },
      },
      {
        '@type': 'Service',
        '@id': absoluteLocalizedUrl(locale, '/consulting') + '#service',
        name: site.seo.home.professionalServiceName,
        url: absoluteLocalizedUrl(locale, '/consulting'),
        areaServed,
        serviceType: consultingCopy[locale === 'zh' ? 'zh' : 'en'].directions.map(item => item.title),
        provider: { '@id': `${siteUrl}/#person` },
      },
    ],
  };
}

export function consultingStructuredData(locale: string) {
  const copy = consultingCopy[locale === 'zh' ? 'zh' : 'en'];
  const url = absoluteLocalizedUrl(locale, '/consulting');
  const serviceId = url + '#service';
  return {
    '@context': 'https://schema.org',
    '@graph': [
      personNode(locale),
      {
        '@type': 'WebPage', '@id': url + '#webpage', url,
        name: copy.page.title, description: copy.page.description,
        inLanguage: locale === 'zh' ? 'zh-CN' : 'en',
        isPartOf: { '@id': siteUrl + '/#website' },
        mainEntity: { '@id': serviceId },
      },
      {
        '@type': 'Service', '@id': serviceId, name: copy.page.title, url,
        provider: { '@id': siteUrl + '/#person' },
        serviceType: copy.directions.map(item => item.title),
        offers: copy.formats.map(item => ({
          '@type': 'Offer', name: item.title, url: url + '#' + item.id,
          description: [item.body, item.price, 'note' in item && item.note].filter(Boolean).join(' · '),
          ...(item.id === 'individual' ? { price: consultingFees.individual, priceCurrency: 'CNY' } : {}),
          ...(item.id === 'training' ? { priceSpecification: {
            '@type': 'UnitPriceSpecification', minPrice: consultingFees.training, priceCurrency: 'CNY', unitCode: 'DAY',
          } } : {}),
        })),
      },
      breadcrumbNode(locale, '/consulting', copy.page.title),
    ],
  };
}

export function collaborationStructuredData(locale: string) {
  const collaboration = getCollaborationCopy(locale);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      personNode(locale),
      {
        '@type': 'ContactPage',
        name: collaboration.title,
        description: collaboration.description,
        hasPart: [
          { '@type': 'WebPageElement', name: collaboration.ventures.title, url: absoluteLocalizedUrl(locale, collaborateHref) + '#ventures' },
          { '@type': 'WebPageElement', name: collaboration.consulting.title, url: absoluteLocalizedUrl(locale, collaborateHref) + '#consulting' },
          { '@type': 'WebPageElement', name: collaboration.speaking.title, url: absoluteLocalizedUrl(locale, collaborateHref) + '#speaking' },
        ],
        url: absoluteLocalizedUrl(locale, collaborateHref),
        inLanguage: locale === 'zh' ? 'zh-CN' : 'en',
        isPartOf: { '@id': `${siteUrl}/#website` },
        mainEntity: { '@id': `${siteUrl}/#person` },
      },
      breadcrumbNode(locale, collaborateHref, collaboration.title),
    ],
  };
}

export function studioStructuredData(locale: string) {
  const name = locale === 'zh' ? '云间造物所' : 'Mountain Studio';
  return {
    '@context': 'https://schema.org',
    '@graph': [
      personNode(locale),
      {
        '@type': 'WebPage',
        name,
        url: absoluteLocalizedUrl(locale, '/studio'),
        significantLink: ['agents', 'products', 'towns', 'library', 'community', 'terrace', 'courtyard'].map(
          station => absoluteLocalizedUrl(locale, '/studio#' + station)
        ),
        inLanguage: locale === 'zh' ? 'zh-CN' : 'en',
        isPartOf: { '@id': `${siteUrl}/#website` },
        creator: { '@id': `${siteUrl}/#person` },
      },
      breadcrumbNode(locale, '/studio', name),
    ],
  };
}

function podcastNode(locale: string) {
  const { podcast } = getSiteContent(locale);
  return {
    '@type': 'PodcastSeries',
    '@id': siteUrl + '/zh/podcast#series',
    name: podcast.hero.title,
    description: podcast.hero.subtitle,
    url: absoluteLocalizedUrl(locale, '/podcast'),
    sameAs: podcast.listenUrl,
    inLanguage: 'zh-CN',
    creator: { '@id': siteUrl + '/#person' },
  };
}

export function podcastStructuredData(locale: string) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      personNode(locale),
      podcastNode(locale),
      breadcrumbNode(locale, '/podcast', locale === 'zh' ? '播客' : 'Podcast'),
    ],
  };
}

export function aboutStructuredData(locale: string) {
  const name = locale === 'zh' ? '关于 Darren Su / 苏鹏' : 'About Darren Su / 苏鹏';
  return {
    '@context': 'https://schema.org',
    '@graph': [
      personNode(locale),
      {
        '@type': 'ProfilePage',
        '@id': `${absoluteLocalizedUrl(locale, '/about')}#profile`,
        url: absoluteLocalizedUrl(locale, '/about'),
        name,
        inLanguage: locale === 'zh' ? 'zh-CN' : 'en',
        description: getAboutCopy(locale).description,
        isPartOf: { '@id': `${siteUrl}/#website` },
        mainEntity: { '@id': `${siteUrl}/#person` },
      },
      breadcrumbNode(locale, '/about', name),
    ],
  };
}

export function servicesStructuredData(locale: string) {
  const site = getSiteContent(locale);
  const { collaborations } = getPortfolio(locale);
  const pageName = site.seo.services.listName;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ItemList',
        name: pageName,
        url: absoluteLocalizedUrl(locale, '/services'),
        itemListElement: collaborations.map((item, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          item: {
            '@type': 'Service',
            '@id': absoluteLocalizedUrl(locale, `/services#${item.id}`),
            url: absoluteLocalizedUrl(locale, `/services#${item.id}`),
            name: item.title,
            description: item.description,
            provider: { '@id': `${siteUrl}/#person` },
            areaServed,
            availableChannel: {
              '@type': 'ServiceChannel',
              serviceUrl: absoluteLocalizedUrl(locale, `/services#${item.id}`),
              availableLanguage: ['English', 'Chinese'],
            },
          },
        })),
      },
      {
        '@type': 'WebPage',
        name: pageName,
        url: absoluteLocalizedUrl(locale, '/services'),
        inLanguage: locale === 'zh' ? 'zh-CN' : 'en',
        about: { '@id': siteUrl + '/#person' },
        citation: talkRecords.flatMap(({ sources }) => sources.map(source => source.href)),
      },
      personNode(locale),
      breadcrumbNode(locale, '/services', pageName),
    ],
  };
}

export function workStructuredData(locale: string) {
  const { work } = getPortfolio(locale);
  const name = locale === 'zh' ? 'Darren Su 的实践' : 'Darren Su Practice';

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ItemList',
        '@id': absoluteLocalizedUrl(locale, '/projects') + '#items',
        name,
        url: absoluteLocalizedUrl(locale, '/projects'),
        itemListElement: work.map((item, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          item: {
            '@type': 'CreativeWork',
            name: item.title,
            description: item.summary,
            creator: { '@id': `${siteUrl}/#person` },
            url: absoluteLocalizedUrl(locale, `/work/${item.id}`),
          },
        })),
      },
      personNode(locale),
      breadcrumbNode(locale, '/projects', name),
    ],
  };
}

export function workCaseStructuredData(work: PortfolioWork, locale: string) {
  const url = absoluteLocalizedUrl(locale, `/work/${work.id}`);
  const workIndexName = locale === 'zh' ? '作品与实践' : 'Portfolio';

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CreativeWork',
        '@id': `${url}#case-study`,
        url,
        mainEntityOfPage: url,
        name: work.title,
        description: work.summary,
        image: work.image ? `${siteUrl}${work.image}` : undefined,
        creator: { '@id': `${siteUrl}/#person` },
        contentLocation: { '@type': 'Place', name: work.location },
        inLanguage: locale === 'zh' ? 'zh-CN' : 'en',
        isPartOf: { '@id': absoluteLocalizedUrl(locale, '/projects') + '#collection' },
        citation: work.caseStudy.materials?.map((material) => ({
          '@type': 'CreativeWork',
          name: material.title,
          description: material.description,
          url: material.href.startsWith('/')
            ? absoluteLocalizedUrl(locale, material.href)
            : material.href,
        })),
      },
      personNode(locale),
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: locale === 'zh' ? '首页' : 'Home',
            item: absoluteLocalizedUrl(locale),
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: workIndexName,
            item: absoluteLocalizedUrl(locale, '/projects'),
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: work.title,
            item: url,
          },
        ],
      },
    ],
  };
}

function articleAuthors(post: BlogPost, locale: string) {
  return post.authors.map((name) => ({
    '@type': 'Person',
    name,
    ...(isSiteAuthor(name) ? {
      '@id': `${siteUrl}/#person`,
      url: absoluteLocalizedUrl(locale, '/about'),
    } : {}),
  }));
}

type JsonLdNamed = { '@type': string; name: string };

// Names that appear in the article. Typed only where the metadata spec names a type.
const articleMentions: Record<string, JsonLdNamed[]> = {
  'zh/managing-31-ai-employees': [
    { '@type': 'Thing', name: 'OpenClaw' },
    { '@type': 'Thing', name: 'Claude Code' },
    { '@type': 'Thing', name: 'GlobalTechEvents' },
  ],
  'zh/turning-expertise-into-an-asset': [
    { '@type': 'Person', name: '白双' },
    { '@type': 'Organization', name: 'Leapility 跃向' },
  ],
  'en/superai-china-ecosystem-visit': [
    'Zhejiang University',
    'ModelScope',
    'Qwen',
    'Qoder',
    'Datawhale',
    'ZhenFund',
    'MiniMax',
    'Volcano Engine',
    'Trae',
    'SenseTime',
  ].map((name) => ({ '@type': 'Organization', name })),
};

const articleContentLocations: Record<string, string[]> = {
  'en/superai-china-ecosystem-visit': ['Hangzhou', 'Shanghai'],
};

// The reference list is a single markdown section, so citation stays derived from the article
// instead of a multi-line frontmatter field. Other articles do not get a citation property.
function referenceCitations(content: string): Array<{ '@type': 'CreativeWork'; name: string; url: string }> {
  const match = content.match(/(?:^|\n)### 参考与延伸阅读\n([\s\S]*)$/);
  if (!match) return [];
  const citations = [];
  for (const line of match[1].split('\n')) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    const item = trimmed.match(/^- \[(.+)\]\((https?:\/\/[^)\s]+)\)$/);
    if (!item) break;
    citations.push({ '@type': 'CreativeWork' as const, name: item[1], url: item[2] });
  }
  return citations;
}

export function articleStructuredData(post: BlogPost, locale: string) {
  const listPath = '/blog';
  const url = absoluteLocalizedUrl(locale, `/blog/${post.slug}`);
  const blogName = locale === 'zh' ? '文章' : 'Writing';
  const articleKey = `${locale}/${post.slug}`;
  const mentions = articleMentions[articleKey] ?? [];
  const contentLocations = articleContentLocations[articleKey] ?? [];
  const citations = referenceCitations(post.content);

  const changzhiVideo = post.slug === 'changzhi-small-city-ai'
    ? [{
        '@type': 'VideoObject',
        name: post.title,
        description: post.description,
        thumbnailUrl: `${siteUrl}${post.image.url}`,
        uploadDate: '2026-10-05T20:30:22+08:00',
        duration: 'PT5M51S',
        embedUrl: 'https://open.douyin.com/player/video?vid=7693160082292477235&autoplay=0',
        url: 'https://www.douyin.com/video/7693160082292477235',
        author: { '@id': `${siteUrl}/#person` },
      }]
    : [];

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting',
        '@id': `${url}#article`,
        mainEntityOfPage: url,
        url,
        headline: post.title,
        ...(post.seoTitle ? { alternativeHeadline: post.seoTitle } : {}),
        description: post.description,
        ...(post.date ? { datePublished: post.date } : {}),
        ...(post.dateModified ? { dateModified: post.dateModified } : {}),
        author: articleAuthors(post, locale),
        publisher: { '@id': `${siteUrl}/#person` },
        image: `${siteUrl}${post.image.url}`,
        keywords: [...post.tags, ...(post.seoKeywords ?? [])].join(', '),
        ...(post.about?.length ? { about: post.about.map((name) => ({ '@type': 'Thing', name })) } : {}),
        ...(mentions.length ? { mentions } : {}),
        ...(contentLocations.length ? { contentLocation: contentLocations.map((name) => ({ '@type': 'Place', name })) } : {}),
        ...(citations.length ? { citation: citations } : {}),
        inLanguage: locale === 'zh' ? 'zh-CN' : 'en',
        isPartOf: { '@id': `${siteUrl}/#website` },
      },
      ...changzhiVideo,
      personNode(locale),
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: locale === 'zh' ? '首页' : 'Home',
            item: absoluteLocalizedUrl(locale),
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: blogName,
            item: absoluteLocalizedUrl(locale, listPath),
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: post.title,
            item: url,
          },
        ],
      },
    ],
  };
}

export function seriesStructuredData(slug: SeriesSlug, locale: string) {
  const copy = getSeriesCopy(slug, locale);
  const url = absoluteLocalizedUrl(locale, `/blog/topic/${slug}`);
  const posts = getPostsBySeries(locale, slug);

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          ...breadcrumbNode(locale, '/blog', locale === 'zh' ? '文章' : 'Writing').itemListElement,
          { '@type': 'ListItem', position: 3, name: copy.name, item: url },
        ],
      },
      {
        '@type': 'CollectionPage',
        '@id': `${url}#page`,
        name: copy.name,
        description: seriesMetaDescription(slug, locale),
        url,
        inLanguage: locale === 'zh' ? 'zh-CN' : 'en',
        isPartOf: { '@id': `${siteUrl}/#website` },
        mainEntity: { '@id': `${url}#items` },
      },
      {
        '@type': 'ItemList',
        '@id': `${url}#items`,
        name: copy.name,
        numberOfItems: posts.length,
        itemListElement: posts.map((post, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: post.title,
          url: absoluteLocalizedUrl(locale, `/blog/${post.slug}`),
        })),
      },
    ],
  };
}

export function blogStructuredData(posts: BlogPost[], locale: string) {
  const url = absoluteLocalizedUrl(locale, '/blog');
  const name = locale === 'zh' ? '文章与播客' : 'Writing & podcast';

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Blog',
        '@id': `${url}#blog`,
        name,
        url,
        inLanguage: locale === 'zh' ? 'zh-CN' : 'en',
        author: { '@id': `${siteUrl}/#person` },
        blogPost: posts.map((post) => ({
          '@type': 'BlogPosting',
          '@id': absoluteLocalizedUrl(locale, '/blog/' + post.slug) + '#article',
          headline: post.title,
          description: post.description,
          ...(post.date ? { datePublished: post.date } : {}),
          ...(post.dateModified ? { dateModified: post.dateModified } : {}),
          url: absoluteLocalizedUrl(locale, `/blog/${post.slug}`),
          image: `${siteUrl}${post.image.url}`,
          author: articleAuthors(post, locale),
        })),
      },
      podcastNode(locale),
      personNode(locale),
      breadcrumbNode(locale, '/blog', name),
    ],
  };
}

function directoryItem(entry: Entry, locale: string) {
  const url = absoluteLocalizedUrl(locale, entry.path);
  const author = { '@id': siteUrl + '/#person' };
  return {
    '@type': 'CreativeWork',
    '@id': url + (entry.group === 'products' ? '#project' : '#case-study'),
    mainEntityOfPage: url,
    isPartOf: { '@id': absoluteLocalizedUrl(locale, '/projects') + '#collection' },
    url,
    name: entry.name,
    description: entry.intro,
    creator: entry.collaborator ? [author, { '@type': 'Person', name: entry.collaborator }] : author,
    image: siteUrl + entry.image,
    inLanguage: locale === 'zh' ? 'zh-CN' : 'en',
    sameAs: entry.url,
  };
}

export function projectsStructuredData(locale: string) {
  const name = locale === 'zh' ? '作品与实践' : 'Portfolio';
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ItemList',
        '@id': absoluteLocalizedUrl(locale, '/projects') + '#items',
        name,
        url: absoluteLocalizedUrl(locale, '/projects'),
        itemListElement: getDirectory(locale).map((entry, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          item: directoryItem(entry, locale),
        })),
      },
      {
        '@type': 'CollectionPage',
        '@id': absoluteLocalizedUrl(locale, '/projects') + '#collection',
        name, url: absoluteLocalizedUrl(locale, '/projects'),
        inLanguage: locale === 'zh' ? 'zh-CN' : 'en',
        isPartOf: { '@id': siteUrl + '/#website' },
        mainEntity: { '@id': absoluteLocalizedUrl(locale, '/projects') + '#items' },
      },
      personNode(locale),
      breadcrumbNode(locale, '/projects', name),
    ],
  };
}

export function productStructuredData(entry: Entry, locale: string) {
  const crumbs = breadcrumbNode(locale, '/projects', locale === 'zh' ? '作品与实践' : 'Portfolio');
  return {
    '@context': 'https://schema.org',
    '@graph': [
      directoryItem(entry, locale),
      personNode(locale),
      {
        ...crumbs,
        itemListElement: [
          ...crumbs.itemListElement,
          {
            '@type': 'ListItem',
            position: crumbs.itemListElement.length + 1,
            name: entry.name,
            item: absoluteLocalizedUrl(locale, entry.path),
          },
        ],
      },
    ],
  };
}
