import { allLanguages } from '@/lib/public-index';
import { siteUrl, rssPath } from '@/lib/site-config';

export const dynamic = 'force-static';

export function GET() {
  return Response.json({
    site: siteUrl,
    index: siteUrl + '/llms.txt',
    sitemap: siteUrl + '/sitemap.xml',
    feed: siteUrl + rssPath,
    languages: allLanguages(),
  }, { headers: { 'X-Robots-Tag': 'noindex, follow' } });
}
