import { productIds } from '@/lib/portfolio/directory';
import { MetadataRoute } from 'next';
import { defaultLocale, locales } from '@/i18n/config';
import { getAllPosts, getPostBySlug } from '@/lib/blog';
import { getPortfolio } from '@/lib/portfolio';
import { seriesSlugs } from '@/lib/series';
import { siteUrl as baseUrl } from '@/lib/site-config';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseRoutes = [
    '',
    '/projects',
    ...productIds.map(id => '/projects/' + id),
    '/services',
    '/consulting',
    '/collaborate',
    '/about',
    '/blog',
    '/podcast',
    '/studio',
  ];

  const sitemap: MetadataRoute.Sitemap = [];

  for (const route of baseRoutes) {
    const languages = Object.fromEntries(
      locales.map((locale) => [locale, `${baseUrl}/${locale}${route}`])
    );
    languages['x-default'] = `${baseUrl}/${defaultLocale}${route}`;

    for (const locale of locales) {
      sitemap.push({
        url: `${baseUrl}/${locale}${route}`,
        changeFrequency: route === '' || route === '/blog' ? 'weekly' : 'monthly',
        priority: route === '' ? 1 : 0.8,
        alternates: { languages },
      });
    }
  }

  for (const locale of locales) {
    for (const post of getAllPosts(locale)) {
      const route = `/blog/${post.slug}`;
      const availableLocales = locales.filter((item) => getPostBySlug(post.slug, item));
      const languages = Object.fromEntries(
        availableLocales.map((item) => [item, `${baseUrl}/${item}${route}`])
      );

      if (availableLocales.length > 1) {
        const fallbackLocale = availableLocales.includes(defaultLocale)
          ? defaultLocale
          : availableLocales[0];
        languages['x-default'] = `${baseUrl}/${fallbackLocale}${route}`;
      }

      sitemap.push({
        url: `${baseUrl}/${locale}${route}`,
        // Publication dates do not establish when a page was last updated.
        ...(post.dateModified ? { lastModified: post.dateModified } : {}),
        changeFrequency: 'monthly',
        priority: 0.7,
        alternates: { languages },
      });
    }
  }

  for (const slug of seriesSlugs) {
    const route = `/blog/topic/${slug}`;
    const languages = Object.fromEntries(
      locales.map((locale) => [locale, `${baseUrl}/${locale}${route}`])
    );
    languages['x-default'] = `${baseUrl}/${defaultLocale}${route}`;

    for (const locale of locales) {
      sitemap.push({
        url: `${baseUrl}/${locale}${route}`,
        changeFrequency: 'weekly',
        priority: 0.74,
        alternates: { languages },
      });
    }
  }

  const workIds = getPortfolio(defaultLocale).work.map((item) => item.id);
  for (const id of workIds) {
    const route = `/work/${id}`;
    const languages = Object.fromEntries(
      locales.map((locale) => [locale, `${baseUrl}/${locale}${route}`])
    );
    languages['x-default'] = `${baseUrl}/${defaultLocale}${route}`;

    for (const locale of locales) {
      sitemap.push({
        url: `${baseUrl}/${locale}${route}`,
        changeFrequency: 'monthly',
        priority: 0.72,
        alternates: { languages },
      });
    }
  }

  return sitemap;
}
