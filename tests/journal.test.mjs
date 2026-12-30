import assert from 'node:assert/strict';
import test from 'node:test';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
require.extensions['.css'] = () => {};
const { NextIntlClientProvider } = require('next-intl');
const { getAllPosts } = require('../src/lib/blog.ts');
const { featureSlugs, journalEntries, journalTopics } = require('../src/lib/journal.ts');
const { blogStructuredData } = require('../src/lib/seo.ts');
const { getSiteContent } = require('../src/lib/siteContent.ts');
const { seriesSlugs } = require('../src/lib/series.ts');
const Journal = require('../src/app/[locale]/blog/page.tsx').default;

test('journal dividers do not depend on a platform emoji font', () => {
  const css = readFileSync(new URL('../src/app/[locale]/blog/journal.css', import.meta.url), 'utf8');
  assert.doesNotMatch(css, /✳|\\2733/i);
});

for (const locale of ['zh', 'en']) {
  const posts = getAllPosts(locale);
  const entries = journalEntries(posts, locale);
  const slugs = new Set(posts.map((post) => post.slug));

  test(locale + ' journal features and related articles resolve in the selected language', () => {
    for (const slug of Object.values(featureSlugs)) assert.ok(slugs.has(slug), slug);
    assert.deepEqual(
      entries.map((entry) => entry.slug),
      [...slugs],
    );
    assert.deepEqual(new Set(entries.map((entry) => entry.topic)), new Set(Object.keys(journalTopics)));
    entries.forEach((entry, i) => {
      assert.equal(entry.readingTime, posts[i].readingTime);
      assert.equal(entry.title, posts[i].title);
      assert.ok(entry.summary.trim());
      if (locale === 'en') assert.doesNotMatch(entry.summary, /\p{Script=Han}/u);
      assert.notEqual(entry.related?.slug, entry.slug);
      if (entry.related) assert.ok(slugs.has(entry.related.slug));
      assert.equal('content' in entry, false);
    });
    const recap = entries.find((entry) => entry.slug === '2025-year-in-review');
    assert.equal(recap.dateLabel, locale === 'zh' ? '年度回顾' : 'year in review');
  });

  test(locale + ' archive, subscription and topic links render before hydration', async () => {
    const el = await Journal({ params: Promise.resolve({ locale }) });
    const html = renderToStaticMarkup(
      createElement(NextIntlClientProvider, { locale, messages: {}, timeZone: 'Asia/Shanghai' }, el),
    );
    const doc = new JSDOM(html).window.document;
    assert.equal(doc.querySelector('h1').textContent.trim(), locale === 'zh' ? '文章与播客' : 'Writing & podcast');
    const nav = doc.querySelector('.sectionnav');
    assert.deepEqual([...nav.querySelectorAll('a')].map(a => a.hash), ['#featured', '#podcast', '#notes-index']);
    assert.equal(nav.querySelectorAll(':scope > svg[aria-hidden="true"]').length, 2);
    assert.ok(doc.querySelector('.lead .by svg[aria-hidden="true"]'));
    assert.doesNotMatch(doc.querySelector('.journal').textContent, /✳/);
    const title = doc.querySelector('.lead h2 a');
    assert.equal(title.textContent, entries.find(entry => entry.slug === featureSlugs.lead).title);
    if (locale === 'zh') assert.equal(title.querySelector('.keep-together')?.textContent, 'AI 员工');
    const path = '/' + locale + '/blog/';
    assert.deepEqual(
      Array.from(doc.querySelectorAll('#notes-index h4 a'), (a) => a.href),
      posts.map((p) => path + p.slug),
    );
    assert.equal(doc.querySelectorAll('details summary').length, posts.length);
    assert.equal(doc.querySelectorAll('#notes-index time').length, posts.filter((p) => p.date).length);
    assert.deepEqual(
      Array.from(doc.querySelectorAll('.series a'), (a) => a.href),
      seriesSlugs.map((s) => path + 'topic/' + s),
    );
    for (const a of doc.querySelectorAll('a[href^="#"]')) assert.ok(doc.getElementById(a.hash.slice(1)), a.hash);
    const graph = blogStructuredData(posts, locale)['@graph'];
    const series = graph.find((item) => item['@type'] === 'PodcastSeries');
    assert.equal(series.inLanguage, 'zh-CN');
    assert.equal(series.sameAs, getSiteContent(locale).podcast.listenUrl);
    assert.equal(doc.querySelector('#podcast a.btn').href, series.sameAs);
    assert.equal(graph.find((item) => item['@type'] === 'Blog').blogPost.length, posts.length);
  });
}
test('new entries use the original summary and unavailable recommendations never leave the locale', () => {
  const lead = getAllPosts('en').find((p) => p.slug === featureSlugs.lead);
  const [article] = journalEntries([lead], 'en');
  assert.equal(article.related, undefined);
  const [fresh] = journalEntries([{ ...lead, slug: 'new-example' }], 'en');
  assert.equal(fresh.topic, 'people');
  assert.equal(fresh.summary, lead.description);
});
