import { isLocale, locales } from '@/i18n/config';
import { getDirectory, productIds } from '@/lib/portfolio/directory';
import { markdownResponse, productMarkdown } from '@/lib/content-source';
import { absoluteLocalizedUrl } from '@/lib/public-urls';

export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap(locale => productIds.map(slug => ({ locale, slug })));
}

export async function GET(_request: Request, { params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const product = isLocale(locale)
    ? getDirectory(locale).find(item => item.group === 'products' && item.id === slug)
    : null;
  if (!product) return new Response('Not found', { status: 404, headers: { 'X-Robots-Tag': 'noindex' } });
  return markdownResponse(productMarkdown(product, locale), absoluteLocalizedUrl(locale, product.path), locale);
}
