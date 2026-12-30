import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import test from 'node:test';

const require = createRequire(import.meta.url);
const { deskCopy, division, draftLetter, readView, stations, topics } = require('../src/components/cloud-studio/workbench.ts');
const { createEmailHref } = require('../src/lib/contact.ts');
const { getStudioPhotos, getWorkById } = require('../src/lib/portfolio/index.ts');
const { makeFrame } = require('../src/components/cloud-studio/scene/DeskPavilion.ts');
const { Kit } = require('../src/components/cloud-studio/scene/kit.ts');
const { Box3 } = require('three');

test('desk links open their objects and retired courtyard links land at the desk', () => {
  assert.deepEqual(stations, ['agents', 'products', 'towns', 'library', 'community', 'terrace']);
  for (const name of stations) assert.equal(readView('#'+name), name);
  assert.equal(readView('#work'), 'community');
  for (const hash of ['', '#courtyard', '#bad', '#main-content']) assert.equal(readView(hash), 'desk');
});

test('the five wall photos come from localized event cases and include both Fieldwork stories', () => {
  const zh = getStudioPhotos('zh');
  const en = getStudioPhotos('en');
  assert.deepEqual(zh.map(photo => photo.image), en.map(photo => photo.image));
  assert.equal(new Set(zh.map(photo => photo.image)).size, 5);
  for (const locale of ['zh', 'en']) {
    const photos = getStudioPhotos(locale);
    for (const id of ['superai-china', 'rumata-workshop']) {
      assert.equal(photos.find(photo => photo.id === id)?.href, '/work/' + id);
    }
    for (const photo of photos) {
      const project = getWorkById(locale, photo.id);
      assert.equal(photo.image, project.image);
      assert.equal(photo.imageAlt, project.imageAlt);
      assert.ok(photo.imageWidth > 0 && photo.imageHeight > 0);
      assert.ok(existsSync(new URL('../public' + photo.image, import.meta.url)), photo.image);
    }
  }
});

test('the three scenarios produce accurate plans for every allocation in both languages', () => {
  for (const zh of [true,false]) {
    const {cases} = deskCopy(zh);
    assert.equal(cases.length,3);
    cases.forEach((entry,index) => {
      for (let mask=0;mask<16;mask++) {
        const choices = Array.from({length:4},(_,i)=>Boolean(mask & (1<<i)));
        const {summary, advice, brief} = division(zh,index,choices);
        assert.ok(brief.startsWith(summary));
        assert.equal(summary.split('\n').length,5);
        if (mask & 12) assert.equal(advice,entry.risk);
        entry.tasks.forEach((step,i) => assert.ok(summary.includes(step+' → '+(choices[i]?'AI':zh?'人':'You'))));
        if (mask) assert.match(brief,/不要发送|Do not send/);
      }
    });
  }
});

test('drafts preserve topic, plan, pasted URLs and line breaks without creating extra mail headers', () => {
  for (const zh of [true,false]) for (const topic of topics) {
    const summary = topic === 'division' ? division(zh,1,[true,true,false,false]).summary : '';
    const message='A & B\nhttps://example.org/?one=1&bcc=x#demo';
    const {subject,body}=draftLetter(zh,topic,message,summary);
    const url=new URL(createEmailHref(subject,body));
    assert.equal(url.protocol,'mailto:');
    assert.equal(url.searchParams.get('subject'),deskCopy(zh).topics[topic][0]);
    assert.equal(url.searchParams.get('body'),body);
    assert.equal(url.searchParams.has('bcc'),false);
    assert.ok(body.endsWith(message));
    if (summary) assert.ok(body.includes(summary));
  }
});

test('the teaching model splits into three independent, finite, non-overlapping layers', () => {
  const kit=new Kit();
  try {
    const {base,frame,roof}=makeFrame(kit);
    frame.position.y=.72;
    roof.position.y=1.95;
    const bounds=[base,frame,roof].map(group=>new Box3().setFromObject(group));
    for(const b of bounds) assert.ok([...b.min,...b.max].every(Number.isFinite));
    assert.ok(bounds[0].max.y < bounds[1].min.y);
    assert.ok(bounds[1].max.y < bounds[2].min.y);
  } finally { kit.dispose(); }
});
