import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import JsonLd from '@/components/JsonLd';
import { isLocale } from '@/i18n/config';
import { getDirectory } from '@/lib/portfolio/directory';
import { getExperienceArchive } from '@/lib/experience-archive';
import { createPageMetadata, getProjectsPageKeywords, projectsStructuredData } from '@/lib/seo';
import WorkDirectory from './WorkDirectory';
import '@/components/spatial/work-directory.css';

type Props = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'projects' });
  return createPageMetadata({
    locale,
    path: '/projects',
    title: t('meta.title'),
    description: t('meta.description'),
    keywords: getProjectsPageKeywords(locale),
  });
}
export default async function ProjectsPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <>
      <JsonLd data={projectsStructuredData(locale)} />
      <WorkDirectory entries={getDirectory(locale)} archive={getExperienceArchive(locale)} locale={locale} />
    </>
  );
}
