import type { MetadataRoute } from 'next';
import { allLanguages } from '@/lib/public-index';
import { absoluteLocalizedUrl, languageLinks } from '@/lib/public-urls';

// Group by the unlocalized path first. Missing translations never get a URL.
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = new Map<string, Map<string, MetadataRoute.Sitemap[number]>>();
  for (const lang of allLanguages()) {
    function add(url: string, priority: number, weekly = false, modified?: string) {
      const path = url.slice(lang.home.length) || '/';
      const variants = pages.get(path) ?? new Map();
      if (variants.has(lang.locale)) throw new Error('Duplicate public page ' + url);
      variants.set(lang.locale, {
        url, priority, changeFrequency: weekly ? 'weekly' : 'monthly',
        ...(modified ? { lastModified: modified } : {}),
      });
      pages.set(path, variants);
    }
    add(lang.home, 1, true);
    for (const [name, url] of Object.entries(lang.pages)) add(url, 0.8, name === 'blog');
    for (const product of lang.products) add(product.url, 0.8);
    for (const article of lang.articles) add(article.url, 0.7, false, article.dateModified);
    for (const topic of lang.topics) add(topic.url, 0.74, true);
    for (const work of lang.projects) add(work.url, 0.72);
  }

  return Array.from(pages).flatMap(([path, variants]) => {
    const languages = languageLinks(path, [...variants.keys()], absoluteLocalizedUrl);
    return Array.from(variants.values(), page => ({ ...page, alternates: { languages } }));
  });
}
