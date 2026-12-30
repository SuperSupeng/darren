import { createArticleHeadingAnchors } from '@/lib/article-anchors';
import { archivedArticleImages } from '@/lib/blog-images';

export type MarkdownImageProps = {
  src?: string;
  srcSet?: string;
  sizes?: string;
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeAttribute(value: string): string {
  return escapeHtml(value).replace(/`/g, '&#96;');
}

function renderLink(label: string, rawHref: string): string {
  const href = rawHref.trim();
  const isExternal = /^https?:\/\//i.test(href);
  const isRootRelative = href.startsWith('/') && !href.startsWith('//') && !href.includes('\\');
  const isSafe = isExternal || isRootRelative || href.startsWith('#') || /^mailto:/i.test(href);

  if (!isSafe) return escapeHtml(label);

  const externalAttributes = isExternal ? ' target="_blank" rel="noopener noreferrer"' : '';
  return `<a href="${escapeAttribute(href)}" class="text-zen-gold-dim underline underline-offset-4 hover:text-ink-950"${externalAttributes}>${escapeHtml(label)}</a>`;
}

function renderInlineMarkdown(value: string): string {
  const tokens: string[] = [];
  const store = (html: string) => {
    const index = tokens.push(html) - 1;
    return `@@MDTOKEN${index}@@`;
  };

  let html = value
    .replace(/`([^`]+)`/g, (_, code: string) =>
      store(`<code class="rounded bg-ink-700/8 px-1.5 py-0.5 font-mono text-sm text-zen-gold-dim">${escapeHtml(code)}</code>`)
    )
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label: string, href: string) =>
      store(renderLink(label, href))
    )
    .replace(/(^|[\s(])((?:https?:\/\/)[^\s<)]+)/g, (_, prefix: string, href: string) =>
      `${prefix}${store(`<a href="${escapeAttribute(href)}" class="break-words text-zen-gold-dim underline underline-offset-4 hover:text-ink-950" target="_blank" rel="noopener noreferrer">${escapeHtml(href)}</a>`)}`
    );

  html = escapeHtml(html)
    .replace(/\*\*\*(.*?)\*\*\*/g, '<strong class="text-ink-950"><em>$1</em></strong>')
    .replace(/\*\*(.*?)\*\*/g, '<strong class="text-ink-950">$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>');

  return html.replace(/@@MDTOKEN(\d+)@@/g, (_, index: string) => tokens[Number(index)] ?? '');
}

const inlineImageDimensions: Record<string, { width: number; height: number; backgroundColor?: string }> = {
  ...archivedArticleImages,
  '/blog/expertise-assets/expert-agents.png': { width: 768, height: 390, backgroundColor: '#17241d' },
  '/blog/expertise-assets/expert-knowledge.png': { width: 696, height: 438, backgroundColor: '#f4f1e8' },
  '/blog/expertise-assets/solo-scalable.png': { width: 696, height: 462, backgroundColor: '#f4f1e8' },
  '/blog/expertise-assets/aim-model.png': { width: 673, height: 449, backgroundColor: '#f4f1e8' },
  '/blog/expertise-assets/unique-value.png': { width: 1032, height: 606, backgroundColor: '#f4f1e8' },
  '/blog/expertise-assets/be-unique.png': { width: 480, height: 505, backgroundColor: '#f4f1e8' },
  '/blog/ai-employees/agent-roles.png': { width: 1480, height: 2866 },
  '/blog/ai-employees/agent-town.png': { width: 1922, height: 1080 },
  '/blog/ai-employees/digital-organization.png': { width: 878, height: 834 },
  '/blog/ai-employees/global-tech-events.jpg': { width: 2880, height: 1558 },
  '/blog/ai-employees/management-history.png': { width: 866, height: 738 },
  '/blog/ai-employees/openclaw.png': { width: 1016, height: 1062 },
  '/blog/superai-china/route.png': { width: 225, height: 225 },
  '/blog/superai-china/team.jpg': { width: 1922, height: 1280 },
  '/blog/zongtong-retreat/ani-teacher.jpg': { width: 1280, height: 1920 },
  '/blog/zongtong-retreat/dog-garden.jpg': { width: 1080, height: 1439 },
  '/blog/zongtong-retreat/farewell.jpg': { width: 960, height: 1508 },
  '/blog/zongtong-retreat/meditation.jpg': { width: 1024, height: 1536 },
  '/blog/zongtong-retreat/pigeon.jpg': { width: 960, height: 2079 },
  '/blog/zongtong-retreat/relic.jpg': { width: 960, height: 1696 },
  '/blog/zongtong-retreat/temple.jpg': { width: 1707, height: 1280 },
  '/blog/jindongnan/01.jpg': { width: 1499, height: 1999 },
  '/blog/jindongnan/02.jpg': { width: 1500, height: 2000 },
  '/blog/jindongnan/03.jpg': { width: 2000, height: 1500 },
  '/blog/jindongnan/04.jpg': { width: 1499, height: 1999 },
  '/blog/jindongnan/05.jpg': { width: 2000, height: 1500 },
  '/blog/jindongnan/06.jpg': { width: 1999, height: 1499 },
  '/blog/jindongnan/07.jpg': { width: 2000, height: 1500 },
  '/blog/jindongnan/08.jpg': { width: 1500, height: 2000 },
  '/blog/changzhi/cover.jpg': { width: 941, height: 1255 },
};

// Lightweight block renderer for the local article markdown files.
export function renderMarkdown(
  content: string,
  title: string,
  locale: string,
  {
    onSection,
    responsiveImages = false,
    optimizeImage,
  }: {
    onSection?: (section: { id: string; title: string }) => void;
    responsiveImages?: boolean;
    optimizeImage?: (image: { src: string; alt: string; width: number; height: number }) => MarkdownImageProps;
  } = {},
): string {
  const lines = content.replace(/\r\n/g, '\n').split('\n');
  const output: string[] = [];
  let paragraph: string[] = [];
  let listType: 'ul' | 'ol' | null = null;
  let listItems: string[] = [];
  let imageIndex = 0;
  const nextHeadingAnchors = createArticleHeadingAnchors();

  const flushParagraph = () => {
    if (paragraph.length === 0) return;
    const separator = locale === 'zh' ? '' : ' ';
    output.push(`<p class="mb-6 leading-9">${paragraph.map(renderInlineMarkdown).join(separator)}</p>`);
    paragraph = [];
  };

  const flushList = () => {
    if (!listType || listItems.length === 0) return;
    const tag = listType;
    const className = tag === 'ul'
      ? 'my-6 list-disc space-y-3 pl-5 leading-8 text-ink-700'
      : 'my-6 list-decimal space-y-3 pl-5 leading-8 text-ink-700';
    output.push(`<${tag} class="${className}">${listItems.join('')}</${tag}>`);
    listType = null;
    listItems = [];
  };

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    const trimmed = line.trim();

    if (!trimmed) {
      flushParagraph();
      flushList();
      continue;
    }

    const codeBlock = trimmed.match(/^```(\w+)?$/);
    if (codeBlock) {
      flushParagraph();
      flushList();
      const codeLines: string[] = [];
      index += 1;
      while (index < lines.length && !lines[index].trim().startsWith('```')) {
        codeLines.push(lines[index]);
        index += 1;
      }
      output.push(`<pre tabindex="0" class="my-8 overflow-x-auto rounded-[8px] border border-ink-950/10 bg-paper-100 p-5 font-mono text-sm leading-7 text-ink-800"><code>${escapeHtml(codeLines.join('\n'))}</code></pre>`);
      continue;
    }

    const horizontalRule = trimmed.match(/^([-*_])(?:\s*\1){2,}$/);
    if (horizontalRule) {
      flushParagraph();
      flushList();
      output.push('<hr class="my-10 border-0 border-t border-ink-950/12" />');
      continue;
    }

    const heading = trimmed.match(/^(#{1,6})\s+(.+)$/);
    if (heading) {
      flushParagraph();
      flushList();
      const level = heading[1].length;
      const { id, sectionId } = nextHeadingAnchors(heading[2]);
      if (level === 2) onSection?.({
        id,
        title: heading[2].replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[`*_~]/g, '').trim(),
      });
      const anchorAttributes = `id="${escapeAttribute(id)}" data-article-section="${escapeAttribute(sectionId)}"`;
      const text = `<span id="${escapeAttribute(sectionId)}" aria-hidden="true" class="block scroll-mt-24"></span>${renderInlineMarkdown(heading[2])}`;
      if (level === 1) {
        output.push(`<h1 ${anchorAttributes} class="scroll-mt-24 mt-14 mb-6 font-serif text-4xl leading-tight text-ink-950">${text}</h1>`);
      } else if (level === 2) {
        output.push(`<h2 ${anchorAttributes} class="scroll-mt-24 mt-12 mb-5 font-serif text-3xl leading-tight text-ink-950">${text}</h2>`);
      } else if (level === 3) {
        output.push(`<h3 ${anchorAttributes} class="scroll-mt-24 mt-10 mb-4 text-xl font-medium text-ink-950">${text}</h3>`);
      } else {
        output.push(`<h${level} ${anchorAttributes} class="scroll-mt-24 mt-8 mb-3 text-lg font-medium leading-relaxed text-ink-950">${text}</h${level}>`);
      }
      continue;
    }

    const douyin = trimmed.match(/^:::douyin\s+(https:\/\/open\.douyin\.com\/player\/video\?\S+)\s+(\/blog\/[A-Za-z0-9./_-]+)\s+(.+)$/);
    if (douyin) {
      flushParagraph();
      flushList();
      const embedUrl = douyin[1];
      const poster = douyin[2];
      const embedTitle = douyin[3].trim();
      if (!embedUrl.startsWith('https://open.douyin.com/player/video?')) continue;
      output.push(`<div class="douyin-frame" style="background-image:url('${escapeAttribute(poster)}')"><iframe src="${escapeAttribute(embedUrl)}" title="${escapeAttribute(embedTitle)}" loading="lazy" allow="fullscreen" allowfullscreen></iframe></div>`);
      continue;
    }

    const image = trimmed.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (image) {
      flushParagraph();
      flushList();
      imageIndex += 1;
      const fallbackAlt = locale === 'zh'
        ? `${title}，配图 ${imageIndex}`
        : `${title}, image ${imageIndex}`;
      const imageAlt = image[1].trim() || fallbackAlt;
      const dimensions = inlineImageDimensions[image[2]];
      const sizeAttributes = dimensions
        ? ` width="${dimensions.width}" height="${dimensions.height}"`
        : '';
      const backgroundAttribute = dimensions?.backgroundColor
        ? ` style="background-color:${escapeAttribute(dimensions.backgroundColor)}"`
        : '';
      // Web pages select a suitable image for the reading column; feeds keep portable original URLs.
      const optimized = responsiveImages && dimensions && optimizeImage
        ? optimizeImage({ src: image[2], alt: imageAlt, width: dimensions.width, height: dimensions.height })
        : null;
      const sourceAttributes = optimized?.srcSet
        ? ` srcset="${escapeAttribute(optimized.srcSet)}" sizes="${escapeAttribute(optimized.sizes ?? '')}"`
        : '';
      const imageMarkup = `<img src="${escapeAttribute(optimized?.src ?? image[2])}"${sourceAttributes} alt="${escapeAttribute(imageAlt)}"${sizeAttributes}${backgroundAttribute} loading="lazy" decoding="async" class="my-8 h-auto max-w-full rounded-[8px]" />`;
      const originalLabel = locale === 'zh' ? `查看原图：${imageAlt}` : `Open original image: ${imageAlt}`;
      output.push(optimized
        ? `<a href="${escapeAttribute(image[2])}" target="_blank" rel="noopener noreferrer" aria-label="${escapeAttribute(originalLabel)}" title="${escapeAttribute(originalLabel)}">${imageMarkup}</a>`
        : imageMarkup);
      continue;
    }

    const quote = trimmed.match(/^>\s?(.*)$/);
    if (quote) {
      flushParagraph();
      flushList();
      const quoteLines: string[] = [];
      while (index < lines.length) {
        const quoteMatch = lines[index].trim().match(/^>\s?(.*)$/);
        if (!quoteMatch) break;
        quoteLines.push(quoteMatch[1]);
        index += 1;
      }
      index -= 1;
      const quoteParagraphs = quoteLines
        .join('\n')
        .split(/\n\s*\n/)
        .filter(Boolean)
        .map((value) => `<p>${renderInlineMarkdown(value.replace(/\n/g, locale === 'zh' ? '' : ' '))}</p>`)
        .join('');
      output.push(`<blockquote class="my-6 space-y-4 border-l border-zen-gold/45 pl-5 font-serif text-xl leading-relaxed text-ink-700">${quoteParagraphs}</blockquote>`);
      continue;
    }

    const unorderedItem = trimmed.match(/^[-*]\s+(.+)$/);
    const orderedItem = trimmed.match(/^\d+\.\s+(.+)$/);
    if (unorderedItem || orderedItem) {
      flushParagraph();
      const nextType = unorderedItem ? 'ul' : 'ol';
      if (listType && listType !== nextType) {
        flushList();
      }
      listType = nextType;
      listItems.push(`<li>${renderInlineMarkdown((unorderedItem || orderedItem)?.[1] ?? '')}</li>`);
      continue;
    }

    flushList();
    paragraph.push(trimmed);
  }

  flushParagraph();
  flushList();

  return output.join('\n');
}
