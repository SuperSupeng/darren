import { locales, type Locale } from '@/i18n/config';
import { getAllPosts } from './blog';
import { getCollaborationCopy } from './collaboration-copy';
import { consultingCopy } from './consulting-copy';
import { getPortfolio } from './portfolio';
import { getDirectory } from './portfolio/directory';
import { absoluteLocalizedUrl } from './public-urls';
import { seriesCatalog, seriesSlugs } from './series';
import { getAboutRoles, personAlternateNames, personName, publicSections, siteUrl } from './site-config';

// This module only runs during static generation. Export a small, explicit
// selection of public fields, never the raw Markdown or internal contact data.
export function publicIndex(locale: Locale) {
  const home = absoluteLocalizedUrl(locale);
  const collaboration = getCollaborationCopy(locale);
  const resource = (path: string) => ({ url: home + path, markdown: home + path + '/source.md' });
  return {
    locale,
    home,
    pages: Object.fromEntries(publicSections.filter(page => page.href !== '/')
      .map(page => [page.href.slice(1), home + page.href])),
    profile: {
      id: siteUrl + '/#person', name: personName, alternateNames: personAlternateNames,
      roles: getAboutRoles(locale), url: home + '/about',
    },
    collaboration: {
      title: collaboration.title,
      summary: collaboration.description, url: home + '/collaborate',
    },
    consulting: consultingCopy[locale].formats.map(item => ({
      title: item.title, summary: item.body, price: item.price,
      ...('note' in item ? { note: item.note } : {}),
      url: home + '/consulting#' + item.id,
    })),
    topics: seriesSlugs.map(slug => ({
      slug, name: seriesCatalog[slug].name[locale], url: home + '/blog/topic/' + slug,
    })),
    articles: getAllPosts(locale).map(post => ({
      title: post.title, summary: post.description, authors: post.authors, date: post.date,
      dateModified: post.dateModified, series: post.series, tags: post.tags,
      ...resource('/blog/' + post.slug),
    })),
    // Keep the original projects field for clients reading the case archive.
    projects: getPortfolio(locale).work.map(work => ({
      title: work.title, summary: work.summary, role: work.role, ...resource('/work/' + work.id),
    })),
    products: getDirectory(locale).filter(item => item.group === 'products').map(item => ({
      id: item.id, title: item.name, summary: item.intro, role: item.role,
      collaborator: item.collaborator, externalUrl: item.url, ...resource(item.path),
    })),
  };
}

export function allLanguages() {
  return locales.map(publicIndex);
}
