import type { Metadata } from 'next';
import CloudStudio from '@/components/cloud-studio/CloudStudio';
import { getStudioContent } from '@/lib/studio-content';
import JsonLd from '@/components/JsonLd';
import { getSiteContent } from '@/lib/siteContent';
import { createPageMetadata, studioStructuredData } from '@/lib/seo';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;

  return {
    ...createPageMetadata({
      locale,
      path: '/studio',
      title: locale === 'zh' ? '云间造物所 · 苏鹏的工作室' : 'Mountain Studio',
      description: locale === 'zh' ? '和 AI 分一次工，拆开一座木屋，或看看我和社区一起做的项目。' : 'Explore Darren’s mountain studio: products, agents, writing and community.',
    }),
  };
}

export default async function StudioPage({ params }: Props) {
  const { locale } = await params;
  const { podcast } = getSiteContent(locale);
  return <>
    <JsonLd data={studioStructuredData(locale)} />
    <CloudStudio locale={locale} content={getStudioContent(locale)} podcast={{ subtitle: podcast.hero.subtitle, url: podcast.listenUrl }} />
  </>;
}
