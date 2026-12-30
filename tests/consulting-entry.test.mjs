import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const { consultingCopy, consultingPracticeId } = require('../src/lib/consulting-copy.ts');
const { navigationLinks, collaborateHref, contactEmail, siteUrl } = require('../src/lib/site-config.ts');
const { getWorkById, getWorkInquiry } = require('../src/lib/portfolio/index.ts');
const { homeStructuredData } = require('../src/lib/seo.ts');
const sitemap = require('../src/app/sitemap.ts').default;

const { NextIntlClientProvider } = require('next-intl');
const { GET: llms } = require('../src/app/llms.txt/route.ts');
require.extensions['.css'] = () => {};
const { default: ConsultingPage, generateMetadata } = require('../src/app/[locale]/consulting/page.tsx');

for (const locale of ['zh', 'en']) {
  test(locale + ' consulting page matches its pricing, links, workshop terms and machine-readable version', async () => {
    const copy = consultingCopy[locale];
    const props = { params: Promise.resolve({ locale }) };
    const { window } = new JSDOM(renderToStaticMarkup(createElement(NextIntlClientProvider,
      { locale, messages: {}, timeZone: 'Asia/Shanghai' }, await ConsultingPage(props))));
    const doc = window.document;
    const main = doc.querySelector('main');
    assert.equal(main.querySelector('h1').textContent, copy.page.title);
    assert.deepEqual([...main.querySelectorAll('.consulting-direction')].map(el => el.id),
      ['ai-organization', 'ai-applications', 'gtm']);
    assert.doesNotMatch(main.textContent, /GEO|生成式搜索/);
    assert.ok(main.querySelector('a[href="/' + locale + '/work/' + consultingPracticeId + '"]'));
    assert.ok(main.querySelector('a[href="/' + locale + '/collaborate#ventures"]'));
    for (const a of main.querySelectorAll('a[href^="#"]')) assert.ok(doc.getElementById(a.hash.slice(1)), a.hash);
    const rows = [...main.querySelectorAll('#formats li')];
    assert.deepEqual(rows.map(r => r.id), ['individual', 'training', 'innovation', 'advisory']);
    assert.match(rows[0].textContent, /1,999.*60/);
    assert.match(rows[0].textContent, /企业专项咨询另行商议|Corporate consultations are quoted separately/);
    assert.match(rows[1].textContent, /20,000 .*天起|From CNY 20,000/);
    for (const row of rows.slice(2)) assert.doesNotMatch(row.textContent, /¥|CNY/);
    assert.equal(rows[2].querySelector('a').hash, '#workshop');
    const workshop = main.querySelector('#workshop');
    assert.equal(workshop.querySelectorAll('ol li').length, 4);
    assert.equal(workshop.querySelectorAll('ul li').length, 4);
    assert.match(workshop.textContent, /1–2 天|one or two days/);
    assert.match(workshop.textContent, /30 (天|days)/);
    assert.match(workshop.textContent, /90[- ](天|day)/);
    const subjects = new Set();
    for (const node of [rows[0], rows[1], workshop, rows[3]]) {
      const mail = new URL(node.querySelector('a[href^="mailto:"]').href);
      assert.equal(mail.pathname, contactEmail);
      assert.ok(mail.searchParams.get('body').includes('Darren'));
      subjects.add(mail.searchParams.get('subject'));
    }
    assert.ok(!subjects.has(null));
    assert.equal(subjects.size, 4);
    const graph = JSON.parse(doc.querySelector('script[type="application/ld+json"]').textContent)['@graph'];
    assert.equal(graph.find(n => n['@type'] === 'WebPage').description, (await generateMetadata(props)).description);
    const offers = graph.find(n => n['@type'] === 'Service').offers;
    assert.deepEqual(offers.map(o => new URL(o.url).hash), rows.map(r => '#' + r.id));
    assert.equal(offers[0].price, 1999);
    assert.equal(offers[0].priceCurrency, 'CNY');
    assert.equal(offers[1].priceSpecification.minPrice, 20000);
    assert.equal(offers[1].priceSpecification.unitCode, 'DAY');
    assert.ok(offers.slice(2).every(o => !o.price && !o.priceSpecification));
    const index = await (await llms()).text();
    for (const row of rows) assert.ok(index.includes(row.querySelector('strong').textContent));
    window.close();
  });
}

test('navigation covers all partnerships and homepage schema describes consulting', () => {
  assert.equal(collaborateHref, '/collaborate');
  assert.equal(navigationLinks.at(-1).href, collaborateHref);
  for (const locale of ['zh', 'en']) {
    const service = homeStructuredData(locale)['@graph'].find(item => item['@type'] === 'Service');
    assert.equal(service.url, `${siteUrl}/${locale}/consulting`);
    assert.deepEqual(service.serviceType, consultingCopy[locale].directions.map(d => d.title));
  }
});

test('consulting links the existing 31-agents work and is in the sitemap', () => {
  assert.equal(getWorkById('zh', consultingPracticeId).title, '31 个 Agent 的数字组织实践');
  assert.equal(getWorkById('en', consultingPracticeId).title, 'A Digital Organization with 31 Agents');
  const urls = new Set(sitemap().map(entry => entry.url));
  for (const locale of ['zh', 'en']) {
    assert.ok(urls.has(`${siteUrl}/${locale}/consulting`));
    assert.ok(urls.has(`${siteUrl}/${locale}/work/${consultingPracticeId}`));
    assert.ok(urls.has(`${siteUrl}/${locale}/services`));
  }
});

test('the agent practice leads to organization consulting while event cases retain their relevant inquiry', () => {
  for (const locale of ['zh', 'en']) {
    const inquiry = getWorkInquiry(locale, 'agent-speaking');
    assert.equal(inquiry.href, '/consulting#ai-organization');
    assert.equal(inquiry.description, consultingCopy[locale].page.contact);
    assert.equal(getWorkInquiry(locale, 'superai-china').href, '/services#field-visits');
  }
});
