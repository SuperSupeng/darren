import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { locales } = require('../src/i18n/config.ts');
const { getDirectory, productIds } = require('../src/lib/portfolio/directory.ts');
const { siteUrl, getAboutRoles } = require('../src/lib/site-config.ts');
const { createPageMetadata, projectsStructuredData, workCaseStructuredData } = require('../src/lib/seo.ts');
const { getPortfolio } = require('../src/lib/portfolio/index.ts');
const { GET: catalog } = require('../src/app/catalog.json/route.ts');
const { GET: index } = require('../src/app/llms.txt/route.ts');
const sitemap = require('../src/app/sitemap.ts').default;

test('the catalog lists every canonical page exactly once and matches both discovery formats', async () => {
  const data = await catalog().json();
  const text = await index().text();
  const urls = [];
  for (const lang of data.languages) {
    assert.deepEqual(lang.profile.roles, getAboutRoles(lang.locale));
    assert.equal(lang.profile.url, lang.pages.about);
    assert.deepEqual(lang.products.map(p => p.id).sort(), [...productIds].sort());
    urls.push(lang.home, ...Object.values(lang.pages), ...lang.topics.map(t => t.url));
    for (const item of [...lang.projects, ...lang.products, ...lang.articles]) {
      assert.equal(item.markdown, item.url + '/source.md');
      assert.ok(text.includes('](' + item.markdown + ')'), item.markdown);
      urls.push(item.url);
    }
    for (const offer of lang.consulting) {
      assert.ok(offer.url.startsWith(lang.pages.consulting + '#'));
      assert.ok(text.includes(offer.price));
    }
  }
  for (const url of urls) assert.ok(text.includes('](' + url + ')'), url);
  assert.deepEqual(urls.sort(), sitemap().map(p => p.url).sort());
});

test('every product has a matching bilingual source with its actual role and credits', async () => {
  const source = require('../src/app/[locale]/projects/[slug]/source.md/route.ts');
  const get = (locale, slug) => source.GET(new Request(siteUrl), { params: Promise.resolve({ locale, slug }) });
  assert.deepEqual(source.generateStaticParams(), locales.flatMap(locale => productIds.map(slug => ({ locale, slug }))));
  for (const locale of locales) {
    for (const item of getDirectory(locale).filter(p => p.group === 'products')) {
      const url = siteUrl + '/' + locale + item.path;
      const meta = createPageMetadata({ locale, path: item.path, title: item.name, description: item.intro });
      assert.equal(meta.alternates.types['text/markdown'], url + '/source.md');
      const res = await get(locale, item.id);
      assert.equal(res.status, 200);
      assert.equal(res.headers.get('link'), '<' + url + '>; rel="canonical"');
      assert.match(res.headers.get('content-type'), /^text\/markdown/);
      const body = await res.text();
      for (const value of [item.role, item.name, ...item.text, item.result, item.url, url, item.collaborator].filter(Boolean)) {
        assert.ok(body.includes(value), url + ' missing ' + value);
      }
      assert.doesNotMatch(body, /^date:/m);
    }
  }
  for (const [locale, slug] of [['fr', productIds[0]], ['zh', 'agent-speaking'], ['en', 'missing']]) {
    const res = await get(locale, slug);
    assert.equal(res.status, 404);
    assert.equal(res.headers.get('x-robots-tag'), 'noindex');
  }
});

test('portfolio items reference the same entity on their index and detail pages', () => {
  for (const locale of locales) {
    const items = projectsStructuredData(locale)['@graph'].find(n => n['@type'] === 'ItemList').itemListElement;
    for (const work of getPortfolio(locale).work) {
      const detail = workCaseStructuredData(work, locale)['@graph'].find(n => n['@type'] === 'CreativeWork');
      assert.equal(items.find(x => x.item.url === detail.url).item['@id'], detail['@id']);
    }
  }
});

test('share metadata only announces existing translations', () => {
  const input = { locale: 'zh', title: '测试', description: '测试', path: '/blog/note' };
  assert.deepEqual(createPageMetadata(input).openGraph.alternateLocale, ['en_US']);
  const single = createPageMetadata({ ...input, availableLocales: ['zh'] });
  assert.deepEqual(single.openGraph.alternateLocale, []);
});
