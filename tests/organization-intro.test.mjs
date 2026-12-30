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
  test(`${locale} home and About keep the original introduction and offer two distinct organization cards`, () => {
    const about = getAboutCopy(locale);
    assert.match(about.community[0], /Datawhale.*(开源社区|open-source community)/);
    assert.match(about.world.join(' '), /AGI Villa.*(社区驱动的 AI 原生 Venture Studio|community-driven, AI-native venture studio)/);
    for (const text of [getSiteContent(locale).home.intro[0], about.intro[0]]) {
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
        const expected = locale === 'zh'
          ? [['一个专注于人工智能', '与数据科学的开源社区。'], ['一家由社区驱动的', 'AI 原生 Venture Studio。']]
          : [['An open-source community', 'for AI and data science.'], ['A community-driven,', 'AI-native venture studio.']];
        assert.deepEqual(lines, expected[i]);
        assert.equal(panel.querySelector('.org-description').textContent, expected[i].join(locale === 'zh' ? '' : ' '));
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
