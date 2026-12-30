import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const { articleBody, readingPosition, articleDestination } = require('../src/lib/article-reading.ts');
const { renderMarkdown } = require('../src/lib/render-markdown.ts');
const { getAllPosts } = require('../src/lib/blog.ts');
const { servicesStructuredData, studioStructuredData } = require('../src/lib/seo.ts');
const { talkRecords } = require('../src/lib/talk-records.ts');
const { stations, readView } = require('../src/components/cloud-studio/workbench.ts');
const { swifts } = require('../src/components/cloud-studio/scene/Swifts.ts');
const { Kit } = require('../src/components/cloud-studio/scene/kit.ts');

test('all article indexes match the final headings without changing shared fragment IDs', () => {
  for (const lang of ['zh', 'en'])
    for (const post of getAllPosts(lang)) {
      const sections = [];
      const original = renderMarkdown(post.content, post.title, lang);
      const html = renderMarkdown(articleBody(post.content), post.title, lang, {
        onSection: (entry) => sections.push(entry),
      });
      const dom = new JSDOM(html);
      const { document } = dom.window;
      const headings = [...document.querySelectorAll('h2')].map((h) => ({
        id: h.id,
        title: h.textContent.trim(),
      }));
      assert.deepEqual(headings, sections, post.slug);
      assert.equal(new Set(sections.map((s) => s.id)).size, sections.length);
      assert.deepEqual(html.match(/ id="[^"]+"/g), original.match(/ id="[^"]+"/g));
      assert.doesNotMatch(html, /<strong[^>]*>(目录|Contents)<\/strong>/);
      dom.window.close();
    }
});

test('article progress ends at the last paragraph, ignoring the footer and following links', () => {
  const offsets = [0, 1200, 2350];
  assert.deepEqual(readingPosition(400, 3000, 900, offsets, 100), { percent: 0, active: -1 });
  assert.deepEqual(readingPosition(-1100, 3000, 900, offsets, 100), { percent: 55, active: 1 });
  assert.deepEqual(readingPosition(-2100, 3000, 900, offsets, 100), { percent: 100, active: 2 });
  assert.deepEqual(readingPosition(200, 600, 900, [], 100), { percent: 100, active: -1 });
  assert.equal(articleDestination('zongtong-temple-retreat', true), undefined);
  assert.equal(articleDestination('managing-31-ai-employees', false).href, '/studio#agents');
});

test('public talks have localized context, distinct secure sources and matching structured citations', () => {
  const urls = talkRecords.flatMap((item) => item.sources.map((source) => source.href));
  assert.equal(new Set(urls).size, urls.length);
  for (const lang of ['zh', 'en']) {
    for (const record of talkRecords) {
      assert.equal(record[lang].length, 3);
      for (const source of record.sources) {
        assert.ok(source[lang].trim());
        assert.equal(new URL(source.href).protocol, 'https:');
      }
    }
    const page = servicesStructuredData(lang)['@graph'].find((n) => n['@type'] === 'WebPage');
    assert.deepEqual(page.citation, urls);
    const studio = studioStructuredData(lang)['@graph'].find((n) => n['@type'] === 'WebPage');
    assert.deepEqual(
      studio.significantLink.map((url) => readView(new URL(url).hash)),
      [...stations, 'courtyard'],
    );
  }
  assert.equal(readView('#notes'), 'library');
  assert.equal(readView('#work'), 'community');
  assert.equal(readView('#build'), 'products');
});

test('the courtyard flock follows a finite path clear of the buildings and fades out at night', () => {
  const kit = new Kit();
  try {
    const { flock, update } = swifts(kit);
    const positions = flock.geometry.attributes.position;
    for (let second = 0; second < 32; second++) {
      update(second, 0);
      assert.ok(flock.visible);
      for (let i = 0; i < positions.count; i++) {
        assert.ok(Math.hypot(positions.getX(i), positions.getZ(i)) > 13);
        assert.ok(positions.getY(i) > 4);
      }
    }
    update(36, 1);
    assert.equal(flock.visible, false);
  } finally {
    kit.dispose();
  }
});
