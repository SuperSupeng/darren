import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';
import { act, createElement } from 'react';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const TopicPicker = require('../src/components/cloud-studio/TopicPicker.tsx').default;
const { deskCopy, topics } = require('../src/components/cloud-studio/workbench.ts');

test('letter topics support keyboard preview, cancellation and selection in both languages', async t => {
  const dom = new JSDOM('<div id="mount"></div>');
  globalThis.window = dom.window;
  globalThis.document = dom.window.document;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const { createRoot } = require('react-dom/client');
  const root = createRoot(document.getElementById('mount'));
  t.after(async () => {
    await act(() => root.unmount());
    dom.window.close();
    delete globalThis.window;
    delete globalThis.document;
    delete globalThis.IS_REACT_ACT_ENVIRONMENT;
  });

  for (const zh of [true, false]) {
    const prompts = deskCopy(zh).topics;
    let selected = 'other';
    function render() {
      root.render(createElement(TopicPicker, {
        label: zh ? '来信主题' : 'Subject', prompts, value: selected,
        onChange(topic) { selected = topic; render(); },
      }));
    }
    await act(render);
    const field = document.querySelector('[role=combobox]');
    const list = document.getElementById(field.getAttribute('aria-controls'));
    const key = async key => {
      const event = new window.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
      await act(() => { field.dispatchEvent(event); });
      return event.defaultPrevented;
    };
    assert.equal(field.labels[0].textContent, zh ? '来信主题' : 'Subject');
    assert.equal(list.hidden, true);
    await act(() => field.click());
    assert.equal(list.hidden, false);
    assert.equal(list.children.length, topics.length);
    await key('Home');
    await key('ArrowDown');
    assert.equal(document.getElementById(field.getAttribute('aria-activedescendant')).textContent, prompts.feedback[0]);
    assert.equal(await key('Escape'), true);
    assert.equal(selected, 'other');
    assert.equal(list.hidden, true);
    assert.equal(await key('Escape'), false);
    await key('Home');
    await key('ArrowDown');
    assert.equal(await key('Tab'), false);
    assert.equal(selected, 'feedback');
    assert.equal(list.hidden, true);
    await act(() => field.click());
    await act(() => list.lastElementChild.click());
    assert.equal(selected, 'other');
    assert.equal(field.textContent, prompts.other[0]);
    assert.equal(list.querySelector('[aria-selected=true]'), list.lastElementChild);
    assert.equal(field.getAttribute('aria-expanded'), 'false');
  }
});
