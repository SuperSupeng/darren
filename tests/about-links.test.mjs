import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const require = createRequire(import.meta.url);
const AboutParagraph = require('../src/components/AboutParagraph.tsx').default;
const { NextIntlClientProvider } = require('next-intl');
const { getAboutCopy, getAboutInlineLinks } = require('../src/lib/about.ts');

const expected = {
  en: [
    ['AGI Villa', '/en/blog/why-i-started-agi-villa', 'world'],
    ['GlobalTechEvents', 'https://www.globaltechevents.xyz/authors/darren-su', 'making'],
    ['31 AI agents', '/en/blog/managing-31-ai-employees', 'organization'],
  ],
  zh: [
    ['AGI Villa', '/zh/blog/why-i-started-agi-villa', 'world'],
    ['GlobalTechEvents', 'https://www.globaltechevents.xyz/authors/darren-su', 'making'],
    ['31 个 AI Agent', '/zh/blog/managing-31-ai-employees', 'organization'],
  ],
};

function textContent(html) {
  return html.replace(/<[^>]+>/g, '').replaceAll('&amp;', '&');
}

test('About prose links wrap existing names without changing the sentences', () => {
  for (const locale of ['en', 'zh']) {
    const copy = getAboutCopy(locale);
    const links = getAboutInlineLinks(locale);
    const html = renderToStaticMarkup(createElement(
      NextIntlClientProvider,
      { locale, messages: {} },
      createElement(
        'div',
        null,
        ...copy.world.map((paragraph) => createElement(AboutParagraph, { text: paragraph, links: links.community })),
        ...[...copy.making, ...copy.organization].map((paragraph) => createElement(AboutParagraph, { text: paragraph, links: links.making })),
        createElement('p', null, copy.intro.join('')),
      ),
    ));
    const anchors = [...html.matchAll(/<a\b([^>]*)>([^<]*)<\/a>/g)].map((match) => ({
      attrs: match[1],
      label: match[2],
    }));
    assert.deepEqual(anchors.map((anchor) => anchor.label), expected[locale].map(([label]) => label));
    for (const [label, href] of expected[locale]) {
      const anchor = anchors.find((item) => item.label === label);
      assert.match(anchor.attrs, new RegExp(`href="${href.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`));
      const section = expected[locale].find((item) => item[0] === label)[2];
      assert.equal(copy[section].filter((paragraph) => paragraph.includes(label)).length, 1);
    }
    const external = anchors.find((anchor) => anchor.label === 'GlobalTechEvents');
    assert.match(external.attrs, /target="_blank"/);
    assert.match(external.attrs, /rel="noopener noreferrer"/);
    assert.equal(
      textContent(html),
      [...copy.world, ...copy.making, ...copy.organization, ...copy.intro].join(''),
    );
    const introHtml = html.slice(html.lastIndexOf('<p>'));
    assert.equal(introHtml.includes('<a'), false);
  }
});

test('the two editions tell the same story and credit the closing verse', () => {
  const zh = getAboutCopy('zh');
  const en = getAboutCopy('en');
  for (const key of ['intro', 'engineering', 'community', 'communityStory', 'world', 'making', 'organization',
    'questions', 'podcast', 'life', 'education', 'retreat', 'contactBody']) {
    assert.equal(zh[key].length, en[key].length, key);
    assert.ok([...zh[key], ...en[key]].every(text => text.trim().length > 0));
  }
  assert.equal(zh.verseSource, '《妙法莲华经·药草喻品》');
  assert.match(en.verseSource, /Lotus Sutra, Chapter 5/);
  assert.equal(zh.verse.length, 4);
  assert.equal(zh.verse.at(-1), '所润是一，而各滋茂。');
  assert.match(en.verse.join(' '), /the same rain/);
  for (const copy of [zh, en]) {
    assert.ok(copy.verse.every(line => line.trim().length > 0));
    assert.match(copy.communityStory.join(' '), /40/);
    assert.match(copy.world.join(' '), /Monica/);
    assert.match(copy.retreat.join(' '), /Claude/);
  }
});
