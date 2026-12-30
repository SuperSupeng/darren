import fs from 'fs';
import { cache } from 'react';
import path from 'path';
import { defaultLocale, isLocale, locales, type Locale } from '@/i18n/config';
import { archivedArticleCovers } from '@/lib/blog-images';
import { isSeriesGroupSlug, isSeriesSlug, seriesGroups, type SeriesGroupSlug, type SeriesSlug } from '@/lib/series';

export const articleSections = ['writing', 'field-notes'] as const;
export type ArticleSection = (typeof articleSections)[number];

export interface BlogPost {
  slug: string;
  title: string;
  date?: string;
  dateModified?: string;
  archiveYear?: string;
  dateNote?: string;
  authors: string[];
  description: string;
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string[];
  about?: string[];
  originalUrl?: string;
  tags: string[];
  series?: SeriesSlug;
  seriesGroup?: SeriesGroupSlug;
  section: ArticleSection;
  content: string;
  readingTime: number;
  image: {
    url: string;
    width: number;
    height: number;
  };
}

const BLOG_DIR = path.join(process.cwd(), 'content/blog');

const postImages: Record<string, BlogPost['image']> = {
  ...archivedArticleCovers,
  'turning-expertise-into-an-asset': {
    url: '/blog/expertise-assets/aim-model.png',
    width: 673,
    height: 449,
  },
  'superai-china-ecosystem-visit': {
    url: '/blog/superai-china/team.jpg',
    width: 1922,
    height: 1280,
  },
  'managing-31-ai-employees': {
    url: '/blog/ai-employees/agent-town.png',
    width: 1922,
    height: 1080,
  },
  'zongtong-temple-retreat': {
    url: '/blog/zongtong-retreat/temple.jpg',
    width: 1707,
    height: 1280,
  },
  'jindongnan-travel-notes': {
    url: '/blog/jindongnan/01.jpg',
    width: 1499,
    height: 1999,
  },
  'changzhi-small-city-ai': {
    url: '/blog/changzhi/cover.jpg',
    width: 941,
    height: 1255,
  },
};

const defaultPostImage: BlogPost['image'] = {
  url: '/og-image.png',
  width: 1200,
  height: 630,
};

type ParsedBlogContent = Pick<BlogPost, 'title' | 'date' | 'dateModified' | 'archiveYear' | 'dateNote' | 'authors' | 'description' | 'seoTitle' | 'seoDescription' | 'seoKeywords' | 'about' | 'originalUrl' | 'tags' | 'series' | 'seriesGroup' | 'section' | 'content'>;

// The local articles use single-line fields and an inline tag list.
// Invalid source metadata must fail before it can reach HTML, JSON-LD, or feeds.
export function parseBlogContent(source: string, context = 'Blog article'): ParsedBlogContent {
  const normalized = source.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const match = normalized.match(/^---\n([\s\S]*?)\n---(?:\n|$)([\s\S]*)$/);
  const fail = (message: string): never => {
    throw new Error(`${context}: ${message}`);
  };

  if (!match) return fail('a complete frontmatter block is required');

  const fields = new Map<string, string>();
  for (const line of match[1].split('\n')) {
    if (!line.trim() || line.trimStart().startsWith('#')) continue;
    const separator = line.indexOf(':');
    if (separator <= 0) return fail('frontmatter fields must use key: value');
    const key = line.slice(0, separator).trim();
    if (fields.has(key)) return fail(`duplicate frontmatter field: ${key}`);
    fields.set(key, line.slice(separator + 1).trim());
  }

  const text = (raw: string, field: string): string => {
    let value = raw.trim();
    if (value.startsWith('"') || value.startsWith("'")) {
      if (value.length < 2 || !value.endsWith(value[0])) return fail(`${field} has an unclosed quote`);
      if (value[0] === '"') {
        try {
          value = JSON.parse(value) as string;
        } catch {
          return fail(`${field} has invalid quoted text`);
        }
      } else {
        if (!/^'(?:[^']|'')*'$/.test(value)) return fail(`${field} has invalid quoted text`);
        value = value.slice(1, -1).replace(/''/g, "'");
      }
    } else if (/^[\[\]{|>]/.test(value)) {
      return fail(`${field} must be single-line text`);
    }
    if (!value.trim()) return fail(`${field} must not be empty`);
    if (/[\r\n]/.test(value)) return fail(`${field} must be single-line text`);
    return value;
  };
  const requiredText = (field: string) => text(fields.get(field) ?? '', field);
  const title = requiredText('title');
  const optionalText = (field: string) => fields.has(field) ? requiredText(field) : undefined;
  const date = optionalText('date');
  const dateModified = optionalText('dateModified');
  const archiveYear = optionalText('archiveYear');
  const dateNote = optionalText('dateNote');
  const description = requiredText('description');

  const calendarDate = (value: string, field: string) => {
    const dateValue = new Date(`${value}T00:00:00Z`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)
      || Number.isNaN(dateValue.valueOf())
      || dateValue.toISOString().slice(0, 10) !== value) {
      return fail(`${field} must be a valid calendar date in YYYY-MM-DD format`);
    }
    return value;
  };
  if (date) calendarDate(date, 'date');
  if (dateModified) calendarDate(dateModified, 'dateModified');
  if (archiveYear && !/^[1-9]\d{3}$/.test(archiveYear)) return fail('archiveYear must be a four-digit year');
  if (!date && !archiveYear && !dateNote) return fail('date is required unless archiveYear or dateNote explains the unknown publication date');

  const inlineList = (field: string): string[] => {
    const raw = fields.get(field) ?? '';
    if (!raw.startsWith('[') || !raw.endsWith(']')) return fail(`${field} must be a non-empty inline list`);
    const values: string[] = [];
    let item = '';
    let quote = '';
    const list = raw.slice(1, -1);
    for (let index = 0; index < list.length; index += 1) {
      const character = list[index];
      if (quote === "'" && character === "'" && list[index + 1] === "'") {
        item += "''";
        index += 1;
        continue;
      }
      if (quote === '"' && character === '\\') {
        item += character + (list[++index] ?? '');
        continue;
      }
      if (character === quote) quote = '';
      else if (!quote && (character === '"' || character === "'") && !item.trim()) quote = character;
      if (character === ',' && !quote) {
        values.push(text(item, field));
        item = '';
      } else {
        item += character;
      }
    }
    if (quote) return fail(`${field} has an unclosed quote`);
    values.push(text(item, field));
    return values;
  };
  const tags = inlineList('tags');
  const optionalInlineList = (field: string) => fields.has(field) ? inlineList(field) : undefined;
  const seoTitle = optionalText('seoTitle');
  const seoDescription = optionalText('seoDescription');
  const seoKeywords = optionalInlineList('seoKeywords');
  const about = optionalInlineList('about');
  const originalUrl = optionalText('originalUrl');
  if (originalUrl && !/^https:\/\/\S+$/.test(originalUrl)) return fail('originalUrl must be an https URL');
  if (fields.has('author') && !fields.has('authors')) return fail('use the authors inline list instead of author');
  const authors = fields.has('authors') ? inlineList('authors') : ['Darren Su'];
  if (new Set(authors).size !== authors.length) return fail('authors must not contain duplicate names');
  const seriesValue = optionalText('series');
  if (seriesValue && !isSeriesSlug(seriesValue)) {
    return fail('series must be people-and-orgs, china-ai-on-the-ground, or practice');
  }
  const series = seriesValue as SeriesSlug | undefined;
  const seriesGroupValue = optionalText('seriesGroup');
  if (seriesGroupValue && !isSeriesGroupSlug(seriesGroupValue)) {
    return fail('seriesGroup must be going-global');
  }
  const seriesGroup = seriesGroupValue as SeriesGroupSlug | undefined;
  if (seriesGroup && series !== seriesGroups[seriesGroup].series) {
    return fail('seriesGroup going-global belongs on the practice series');
  }
  const sectionValue = optionalText('section') ?? 'writing';
  if (!articleSections.includes(sectionValue as ArticleSection)) {
    return fail('section must be writing or field-notes');
  }
  const section = sectionValue as ArticleSection;

  const content = match[2];
  if (!content.trim()) return fail('article body must not be empty');
  return {
    title,
    ...(date ? { date } : {}),
    ...(dateModified ? { dateModified } : {}),
    ...(archiveYear ? { archiveYear } : {}),
    ...(dateNote ? { dateNote } : {}),
    authors,
    description,
    ...(seoTitle ? { seoTitle } : {}),
    ...(seoDescription ? { seoDescription } : {}),
    ...(seoKeywords ? { seoKeywords } : {}),
    ...(about ? { about } : {}),
    ...(originalUrl ? { originalUrl } : {}),
    tags,
    ...(series ? { series } : {}),
    ...(seriesGroup ? { seriesGroup } : {}),
    section,
    content,
  };
}

// Archive years locate an older text; they are never converted into publication dates.
// Within the same year, dated entries come first. Undated entries have a stable slug order.
export function compareBlogPosts(a: Pick<BlogPost, 'slug' | 'date' | 'archiveYear'>, b: Pick<BlogPost, 'slug' | 'date' | 'archiveYear'>): number {
  const yearDifference = Number(b.date?.slice(0, 4) ?? b.archiveYear ?? 0) - Number(a.date?.slice(0, 4) ?? a.archiveYear ?? 0);
  if (yearDifference) return yearDifference;
  if (a.date && b.date && a.date !== b.date) return a.date < b.date ? 1 : -1;
  if (Boolean(a.date) !== Boolean(b.date)) return a.date ? -1 : 1;
  return a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0;
}

// 计算阅读时间（中文按字数，英文按词数）
function calculateReadingTime(content: string): number {
  const chineseChars = (content.match(/[\u4e00-\u9fa5]/g) || []).length;
  const words = content.replace(/[\u4e00-\u9fa5]/g, '').split(/\s+/).filter(Boolean).length;
  
  // 中文约 400 字/分钟，英文约 200 词/分钟
  const minutes = Math.ceil(chineseChars / 400 + words / 200);
  return Math.max(1, minutes);
}

function resolveBlogDir(locale: string): string {
  const safeLocale = isLocale(locale) ? locale : defaultLocale;
  const localeDir = path.join(BLOG_DIR, safeLocale);

  if (fs.existsSync(localeDir)) {
    return localeDir;
  }

  return path.join(BLOG_DIR, defaultLocale);
}

// Layout, metadata, translations and the reading rail share this request's parsed posts.
// React releases the cache after rendering, so edits stay visible in development.
export const getAllPosts = cache(function getAllPosts(locale: string = defaultLocale): BlogPost[] {
  const blogDir = resolveBlogDir(locale);

  if (!fs.existsSync(blogDir)) {
    return [];
  }

  const files = fs.readdirSync(blogDir).filter(f => f.endsWith('.md') || f.endsWith('.mdx'));
  
  const posts = files.map(filename => {
    const slug = filename.replace(/\.(md|mdx)$/, '');
    const filePath = path.join(blogDir, filename);
    const fileContent = fs.readFileSync(filePath, 'utf-8');
    
    const parsed = parseBlogContent(fileContent, path.relative(process.cwd(), filePath));
    
    return {
      slug,
      ...parsed,
      readingTime: calculateReadingTime(parsed.content),
      image: postImages[slug] ?? defaultPostImage,
    };
  });

  return posts.sort(compareBlogPosts);
});

export function getPostBySlug(slug: string, locale: string = defaultLocale): BlogPost | null {
  const posts = getAllPosts(locale);
  return posts.find(p => p.slug === slug) || null;
}

export function getLocalizedBlogRoutes(): Array<{ locale: Locale; slug: string }> {
  return locales.flatMap((locale) =>
    getAllPosts(locale).map((post) => ({ locale, slug: post.slug }))
  );
}

export function getPostsBySection(locale: string, section: ArticleSection): BlogPost[] {
  return getAllPosts(locale).filter((post) => post.section === section);
}

// Dated items stay reverse-chronological. Undated items, including archive-year notes, go last.
export function compareSeriesItems<T extends Pick<BlogPost, 'slug' | 'date'>>(a: T, b: T): number {
  if (a.date && b.date && a.date !== b.date) return a.date < b.date ? 1 : -1;
  if (Boolean(a.date) !== Boolean(b.date)) return a.date ? -1 : 1;
  return a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0;
}

export function getPostsBySeries(locale: string, series: SeriesSlug): BlogPost[] {
  return getAllPosts(locale).filter((post) => post.series === series).sort(compareSeriesItems);
}
