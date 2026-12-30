import { allLanguages } from '@/lib/public-index';
import { consultingCopy } from '@/lib/consulting-copy';
import { locales } from '@/i18n/config';
import { getPostsBySeries } from '@/lib/blog';
import { seriesCatalog, seriesSlugs } from '@/lib/series';
import { serviceDescription, serviceOffers } from '@/lib/services-copy';
import {
  contactEmail,
  getPersonJobTitle,
  personDisplayName,
  personProfileLinks,
  publicSections,
  siteUrl,
} from '@/lib/site-config';

export const dynamic = 'force-static';

function describe(item: { title: string; url: string; summary: string }) {
  return '- [' + item.title + '](' + item.url + '): ' + item.summary;
}

export function GET() {
  const languages = allLanguages();
  const articles = languages.flatMap(lang => lang.articles.map(describe));
  const cases = languages.flatMap(lang => lang.projects.map(describe));
  const sourceFiles = languages.flatMap(lang =>
    [...lang.articles, ...lang.projects, ...lang.products].map(
      item => '- [' + item.title + ' (' + lang.locale + ', Markdown)](' + item.markdown + ')'
    )
  );
  // Editors group related sources by path. Titles and summaries live with the content.
  const references = new Map(languages.flatMap(lang =>
    [...lang.articles, ...lang.projects].map(item => [item.url, item] as const)
  ));
  function reading(path: string) {
    const item = references.get(siteUrl + path);
    if (!item) throw new Error('Missing reading in llms.txt ' + path);
    return '- [' + item.title + '](' + item.url + ')';
  }
  const seriesTopics = seriesSlugs.flatMap((slug) => {
    const series = seriesCatalog[slug];
    const items = locales.flatMap((locale) =>
      getPostsBySeries(locale, slug).map(
        (post) => `- [${post.title}](${siteUrl}/${locale}/blog/${post.slug})`
      )
    );
    return [
      `### ${series.name.zh} / ${series.name.en}`,
      `- [${series.name.zh}](${siteUrl}/zh/blog/topic/${slug})`,
      `- [${series.name.en}](${siteUrl}/en/blog/topic/${slug})`,
      ...items,
      '',
    ];
  });
  const topicIndex = [
    '## Topics / 主题索引',
    '',
    ...seriesTopics,
    '### Managing AI agents as a digital organization / 管理 AI 员工与多 Agent 数字组织',
    reading('/zh/blog/managing-31-ai-employees'),
    reading('/en/blog/managing-31-ai-employees'),
    reading('/zh/work/agent-speaking'),
    reading('/en/work/agent-speaking'),
    '',
    '### One-person companies and expert agents / 一人公司（OPC）与专家智能体',
    reading('/zh/blog/turning-expertise-into-an-asset'),
    reading('/en/blog/turning-expertise-into-an-asset'),
    '',
    '### China\'s AI ecosystem, on the ground / 中国 AI 生态现场观察',
    reading('/en/blog/superai-china-ecosystem-visit'),
    reading('/zh/blog/superai-china-ecosystem-visit'),
    reading('/en/work/superai-china'),
    '',
    '### AI learners and developers beyond the largest hubs / 一线城市之外的 AI 学习者与开发者',
    reading('/en/work/aix-creation-festival'),
    reading('/zh/work/aix-creation-festival'),
    reading('/zh/work/datawhale-city-ecosystem'),
    reading('/zh/blog/ai-for-good-youth-classes'),
    '',
    '### AI memory, RAG, and vector databases (2024 technical notes) / AI 记忆、RAG 与向量数据库（2024 技术笔记）',
    reading('/en/blog/how-ai-memory-works'),
    reading('/zh/blog/how-ai-memory-works'),
    reading('/en/blog/rag-from-demo-to-production'),
    reading('/zh/blog/rag-from-demo-to-production'),
    reading('/en/blog/myscaledb-vector-database-dialogue'),
    reading('/zh/blog/myscaledb-vector-database-dialogue'),
    '',
    '### Small-city AI / 小城市 AI',
    reading('/zh/blog/changzhi-small-city-ai'),
    '',
    '### Life and travel / 生活与游记',
    reading('/zh/blog/jindongnan-travel-notes'),
  ].join('\n');

  const body = [
    `# ${personDisplayName}`,
    '',
    '> Darren Su (苏鹏) writes about people and organizations in the age of AI. Find his projects, original writing and ways to work together in English and Chinese.',
    '',
    '## Identity',
    '',
    '- Public name: Darren / Darren Su',
    '- Chinese name: 苏鹏',
    `- Roles (EN): ${getPersonJobTitle('en')}`,
    `- Roles (ZH): ${getPersonJobTitle('zh')}`,
    '- Podcast: 《重新组织》 / Re:Organize · Host',
    `Canonical website: ${siteUrl}`,
    `Primary contact: ${contactEmail}`,
    '',
    '## How to use this site',
    '',
    '- Choose the visitor’s language. Some articles are available in Chinese only.',
    '- Cite the canonical HTML page. Use each source’s own byline and publication date. A case year describes the event.',
    `- [Public content index](${siteUrl}/catalog.json) · [Sitemap](${siteUrl}/sitemap.xml)`,
    '- For enquiries, draft a message for the visitor to review. This site has no booking or sending API.',
    '',
    '## Main pages',
    '',
    ...publicSections.flatMap(page => languages.map(lang => {
      const url = page.href === '/' ? lang.home : lang.pages[page.href.slice(1)];
      return '- [' + page[lang.locale] + '](' + url + ')';
    })),
    '',
    ...languages.map(lang => describe(lang.collaboration)),
    '',
    '## Case studies',
    '',
    'Individual case studies remain at their current `/work/[slug]` URLs. The projects index is `/projects`; `/work` without a slug redirects there.',
    '',
    ...cases,
    '',
    '## Consulting & Advisory / 咨询与顾问',
    '',
    ...locales.flatMap(locale => {
      const copy = consultingCopy[locale];
      return [
        `- [${copy.page.title}](${siteUrl}/${locale}/consulting) · ${copy.directions.map(d => d.title).join(' / ')}`,
        ...copy.formats.map(f => `  - ${f.title} · ${f.price}${'note' in f ? ' · ' + f.note : ''}`),
        `  - ${copy.workshop.title} · ${copy.workshop.deliverables.join(' / ')}`,
      ];
    }),
    '',
    '## Talks and exchanges / 讲座与交流',
    '',
    `- ${serviceOffers.talks.zh.title}: ${serviceDescription('talks', 'zh')}`,
    `- ${serviceOffers.visits.zh.title}`,
    `- ${serviceOffers.visits.en.title}`,
    `- ${serviceOffers.talks.en.title}`,
    `- [讲座与交流](${siteUrl}/zh/services)`,
    `- [Talks and exchanges](${siteUrl}/en/services)`,
    '',
    '## Products and pixel towns / 产品与像素小镇',
    '',
    ...languages.flatMap(lang => lang.products.map(entry =>
      '- [' + entry.title + '](' + entry.url + ') · ' + entry.role + ' · ' + entry.summary
    )),
    '',
    topicIndex,
    '',
    '## Published writing',
    '',
    ...articles,
    '',
    '## Full-text formats',
    '',
    'The HTML pages above are the canonical sources. These alternate formats are generated from the same public content, including authorship, article publication dates, images, and references. Case years describe the work. Product descriptions credit collaborators and link to the original projects.',
    '',
    `- [RSS summaries, Chinese and English](${siteUrl}/rss.xml)`,
    ...sourceFiles,
    '',
    '## Public profiles',
    '',
    ...personProfileLinks.map(([label, href]) => `- ${label}: ${href}`),
  ].join('\n');

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=86400',
    },
  });
}
