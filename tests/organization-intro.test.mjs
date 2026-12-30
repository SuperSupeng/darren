import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import { JSDOM } from 'jsdom';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const require = createRequire(import.meta.url);
const { NextIntlClientProvider } = require('next-intl');
const OrganizationIntro = require('../src/components/OrganizationIntro.tsx').default;
const { getAboutCopy } = require('../src/lib/about.ts');
const { getSiteContent } = require('../src/lib/siteContent.ts');

for (const locale of ['zh', 'en']) {
  test(`${locale} home and About explain both organizations in the prose and cards`, () => {
    const about = getAboutCopy(locale);
    const home = getSiteContent(locale).home;
    const zh = locale === 'zh';
    assert.match(about.community.join(' '), zh ? /AI 开源学习社区.*和学习者一起成长/ : /open-source community for learning AI.*grow (with|alongside) our learners/i);
    assert.match(home.intro.slice(1).join(' '), zh ? /AI 开源学习社区 Datawhale/ : /Datawhale, an open-source community for learning AI/);
    for (const prose of [home.intro.slice(1), about.world]) {
      assert.match(prose.join(' '), /AGI Villa.*(社区驱动的 AI 原生 Venture Studio|community-driven, AI-native venture studio)/);
      assert.match(prose.join(' '), zh ? /和创业者一起做产品[，、]开拓海外市场/ : /founders.*build products.*overseas/);
    }
    for (const text of [home.intro[0], about.intro[0]]) {
      const html = renderToStaticMarkup(createElement(NextIntlClientProvider, { locale, messages: {} },
        createElement(OrganizationIntro, { text, locale })));
      const dom = new JSDOM(html);
      const { document } = dom.window;
      const names = [...document.querySelectorAll('button.org-name')];
      assert.deepEqual(names.map(b => b.textContent), ['Datawhale', 'AGI Villa']);
      assert.equal(new Set(names.map(b => b.getAttribute('popovertarget'))).size, 2);
      for (const [i, button] of names.entries()) {
        const id = button.getAttribute('popovertarget');
        const panel = document.getElementById(id);
        assert.equal(button.getAttribute('aria-controls'), id);
        assert.equal(panel.getAttribute('popover'), 'auto');
        assert.equal(panel.querySelector('img').alt, button.textContent);
        const lines = [...panel.querySelectorAll('.org-description > span')].map(line => line.textContent);
        const [title, purpose] = (zh ? [
          ['AI 开源学习社区', '和学习者一起成长。'],
          ['社区驱动的 AI 原生 Venture Studio', '和创业者一起做产品，开拓海外市场。'],
        ] : [
          ['An open-source community for learning AI', 'We grow alongside our learners.'],
          ['A community-driven, AI-native venture studio', 'We work with founders to build products and expand overseas.'],
        ])[i];
        assert.equal(lines.join(' '), title);
        assert.equal(panel.querySelector('.org-description').textContent, title);
        assert.equal(panel.querySelector('.org-purpose').textContent, purpose);
        assert.equal(panel.querySelector('button[popovertargetaction="hide"]').getAttribute('popovertarget'), id);
        const [story, website] = panel.querySelectorAll('a');
        const path = i === 0 ? 'work/datawhale-city-ecosystem' : 'blog/why-i-started-agi-villa';
        assert.equal(story.getAttribute('href'), '/' + locale + '/' + path);
        assert.equal(website.hostname, i === 0 ? 'www.datawhale.cn' : 'agivilla.com');
        assert.equal(website.rel, 'noopener noreferrer');
        assert.equal(website.target, '_blank');
        assert.equal(/[\u4e00-\u9fff]/.test(panel.textContent), locale === 'zh');
        panel.remove();
      }
      assert.equal(document.querySelector('p').textContent, text);
      dom.window.close();
    }
  });
}
