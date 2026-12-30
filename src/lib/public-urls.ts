import { defaultLocale, locales } from '@/i18n/config';
import { siteUrl } from './site-config';

export function localizedPath(locale: string, path = '/') {
  const route = path === '/' ? '' : path.startsWith('/') ? path : '/' + path;
  return '/' + locale + route;
}

export function absoluteLocalizedUrl(locale: string, path = '/') {
  return siteUrl + localizedPath(locale, path);
}

export function languageLinks(
  path: string,
  available: readonly string[] = locales,
  makeUrl = localizedPath,
) {
  const result = Object.fromEntries(available.map(lang => [lang, makeUrl(lang, path)]));
  if (available.length > 1) {
    const fallback = available.includes(defaultLocale) ? defaultLocale : available[0];
    result['x-default'] = result[fallback];
  }
  return result;
}

export function hasMarkdown(path: string) {
  return /^\/(blog|work|projects)\/[^/.]+$/.test(path);
}
