import { locales } from '@/i18n/config';
import { getAllPosts } from '@/lib/blog';
import { getPortfolio } from '@/lib/portfolio';
import { seriesCatalog, seriesSlugs } from '@/lib/series';
import { siteUrl } from '@/lib/site-config';

export const dynamic = 'force-static';

export function GET() {
  const languages = locales.map(locale => {
    const home = `${siteUrl}/${locale}`;
    const resource = (path: string) => ({ url: home + path, markdown: home + path + '/source.md' });
    return {
      locale,
      home,
      pages: Object.fromEntries(['about', 'projects', 'blog', 'podcast', 'studio', 'services', 'consulting', 'collaborate']
        .map(page => [page, `${home}/${page}`])),
      topics: seriesSlugs.map(slug => ({
        slug, name: seriesCatalog[slug].name[locale], url: `${home}/blog/topic/${slug}`,
      })),
      articles: getAllPosts(locale).map(post => ({
        title: post.title, summary: post.description, authors: post.authors, date: post.date,
        dateModified: post.dateModified, series: post.series, ...resource(`/blog/${post.slug}`),
      })),
      projects: getPortfolio(locale).work.map(work => ({
        title: work.title, summary: work.summary, ...resource(`/work/${work.id}`),
      })),
    };
  });
  return Response.json({ site: siteUrl, index: `${siteUrl}/llms.txt`, feed: `${siteUrl}/rss.xml`, languages },
    { headers: { 'X-Robots-Tag': 'noindex, follow' } });
}
