import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const { NextIntlClientProvider } = require('next-intl');
const { getCollaborationCopy } = require('../src/lib/collaboration-copy.ts');
const { contactEmail } = require('../src/lib/site-config.ts');
const { collaborationStructuredData } = require('../src/lib/seo.ts');
// The node renderer has no CSS loader. This hook is scoped to this test file.
require.extensions['.css'] = () => {};
const { default: CollaboratePage, generateMetadata } = require('../src/app/[locale]/collaborate/page.tsx');

for (const locale of ['zh', 'en']) {
  test(locale + ' collaboration page keeps both paths, links and contact choices accessible before hydration', async () => {
    const props = { params: Promise.resolve({ locale }) };
    const copy = getCollaborationCopy(locale);
    const dom = new JSDOM(renderToStaticMarkup(createElement(NextIntlClientProvider,
      { locale, messages: {}, timeZone: 'Asia/Shanghai' }, await CollaboratePage(props))));
    const doc = dom.window.document;
    const main = doc.querySelector('main');
    assert.equal(main.querySelector('h1').textContent, copy.title);
    const sections = [...main.querySelectorAll(':scope > section')].map(s => s.id);
    assert.deepEqual(sections, ['ventures', 'consulting', 'speaking', 'contact']);
    assert.deepEqual([...main.querySelectorAll(':scope > header a')].map(a => a.hash), ['#ventures', '#consulting']);
    for (const a of main.querySelectorAll('a[href^="#"]')) assert.ok(doc.getElementById(a.hash.slice(1)), a.hash);
    for (const [section, route] of [['ventures', 'projects'], ['consulting', 'consulting'], ['speaking', 'services']]) {
      assert.ok(doc.getElementById(section).querySelector('a[href="/' + locale + '/' + route + '"]'));
    }
    assert.equal(main.querySelectorAll('#ventures .partner-entry').length, 3);
    assert.equal(main.querySelectorAll('#consulting .partner-topic').length, 3);
    assert.equal(main.querySelectorAll('#consulting .partner-entry').length, 3);
    assert.match(main.querySelector('#consulting').textContent, locale === 'zh' ? /付费咨询/ : /paid, independent consulting/);
    const emails = [...main.querySelectorAll('a[href^="mailto:"]')].map(a => new URL(a.href));
    assert.deepEqual(emails.map(e => e.searchParams.get('subject')), [copy.ventures.subject, copy.consulting.subject, null]);
    assert.ok(emails.every(e => e.pathname === contactEmail));
    assert.equal(emails[2].search, '');
    const page = collaborationStructuredData(locale)['@graph'].find(n => n['@type'] === 'ContactPage');
    assert.equal(page.description, (await generateMetadata(props)).description);
    assert.deepEqual(page.hasPart.map(s => new URL(s.url).hash), ['#ventures', '#consulting', '#speaking']);
    dom.window.close();
  });
}
