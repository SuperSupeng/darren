import type { Metadata } from 'next';
import CloudStudio from '@/components/cloud-studio/CloudStudio';
import { getDirectory, townIds } from '@/lib/portfolio/directory';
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
      description: locale === 'zh' ? '在苏鹏的 3D 工作室拆解木构、逛三座像素小镇，试着把一项工作分给自己和 AI。' : 'Explore Darren’s 3D studio, take apart a timber pavilion, visit three pixel towns and try sharing a task with AI.',
    }),
  };
}

export default async function StudioPage({ params }: Props) {
  const { locale } = await params;
  const directory = getDirectory(locale);
  const towns = townIds.map(town => {
    const entry = directory.find(item => item.id === town);
    if (!entry) throw new Error('Missing studio town ' + town);
    const {id, name, intro, image, alt, byline, action, url, path, theme} = entry;
    return {id, name, intro, image, alt, byline, action, url, path, theme};
  });
  const { podcast } = getSiteContent(locale);
  return <>
    <JsonLd data={studioStructuredData(locale)} />
    <CloudStudio locale={locale} towns={towns} content={getStudioContent(locale)} podcast={{ subtitle: podcast.hero.subtitle, url: podcast.listenUrl }} />
  </>;
}
