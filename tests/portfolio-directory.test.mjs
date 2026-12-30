import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { createRequire } from 'node:module';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { JSDOM } from 'jsdom';
const require = createRequire(import.meta.url);
require.extensions['.css'] = () => {};
const { NextIntlClientProvider } = require('next-intl');
const { getDirectory, productIds } = require('../src/lib/portfolio/directory.ts');
const { getExperienceArchive } = require('../src/lib/experience-archive.ts');
const { projectsStructuredData } = require('../src/lib/seo.ts');
const { GET } = require('../src/app/llms.txt/route.ts');
const Directory = require('../src/app/[locale]/projects/WorkDirectory.tsx').default;
const Product = require('../src/app/[locale]/projects/[slug]/page.tsx');
const hosts = {
  aisleping: 'ces.darren-su.com',
  mushenzhen: 'musz.matchpoint.careers',
  poptown: 'poptown.darren-su.com',
};
for (const locale of ['zh', 'en']) {
  function render(el) {
    return new JSDOM(
      renderToStaticMarkup(
        createElement(NextIntlClientProvider, { locale, messages: {}, timeZone: 'Asia/Shanghai' }, el),
      ),
    ).window.document;
  }
  test(locale + ' portfolio includes five features, the full linked index and legacy destinations', () => {
    const entries = getDirectory(locale);
    const archive = getExperienceArchive(locale);
    const d = render(createElement(Directory, { entries, locale, archive }));
    assert.equal(d.querySelectorAll('#selected article').length, 5);
    assert.equal(d.querySelectorAll('.town-buttons button').length, 3);
    assert.equal(d.querySelectorAll('#experience-archive li').length, 18);
    for (const id of [
      'work-archive',
      'product-workbench',
      'product-guanmu',
      'towns',
      'amd-datawhale-program',
      'singapore-opc',
    ])
      assert.ok(d.getElementById(id), id);
    const paths = entries.map((e) => '/' + locale + e.path);
    assert.equal(new Set(paths).size, 14);
    assert.deepEqual(
      Array.from(d.querySelectorAll('#index .row'), (a) => a.href),
      paths,
    );
    assert.deepEqual(
      projectsStructuredData(locale)['@graph'][0].itemListElement.map((i) => new URL(i.item.url).pathname),
      paths,
    );
    for (const item of entries) {
      assert.ok(!item.related || entries.some((row) => row.id === item.related));
      assert.ok(!item.name.toLowerCase().includes('matchpoint'));
      for (const asset of [item.image, item.photo].filter(Boolean))
        assert.ok(fs.existsSync('public' + asset), asset);
    }
  });
  test(locale + ' shareable product pages, town destinations, metadata and discovery index agree', async () => {
    const llms = await (await GET()).text();
    const entries = getDirectory(locale);
    assert.deepEqual(
      Product.generateStaticParams().map((p) => p.slug),
      [...productIds],
    );
    for (const slug of productIds) {
      const entry = entries.find((e) => e.id === slug);
      const props = { params: Promise.resolve({ locale, slug }) };
      const d = render(await Product.default(props));
      assert.equal(d.querySelector('h1').textContent, entry.name);
      const visit = d.querySelector('main a[target="_blank"]');
      assert.equal(visit.getAttribute('href'), entry.url);
      assert.equal(visit.rel, 'noopener noreferrer');
      if (hosts[slug]) assert.equal(new URL(entry.url).hostname, hosts[slug]);
      const data = JSON.parse(d.querySelector('script[type="application/ld+json"]').textContent)['@graph'][0];
      assert.equal(data.sameAs, entry.url);
      assert.equal(data.description, (await Product.generateMetadata(props)).description);
      assert.ok(llms.includes(data.url));
    }
  });
}
