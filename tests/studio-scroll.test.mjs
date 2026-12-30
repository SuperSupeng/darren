import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';
const { ramp, revealAt } = createRequire(import.meta.url)('../src/components/studio/studio-scroll.ts');

test('the scroll effect is reversible, clamped, and smooth at each end', () => {
  const samples = [-1, 0, .1, .25, .5, .75, .9, 1, 2].map(x => ramp(x, 0, 1));
  assert.deepEqual(samples, [...samples].sort((a,b) => a - b));
  assert.equal(samples[0], 0);
  assert.equal(samples.at(-1), 1);
  assert.equal(samples[4], .5);
  assert.ok(samples[2] < .05 && samples[6] > .95);
  assert.equal(ramp(.03, .3, .96), 0);
  assert.equal(ramp(1, .3, .96), 1);
});

test('each centered story gets one unobstructed image across desktop sizes', () => {
  for (const vh of [600, 720, 900, 1080, 1400]) {
    const height = Math.max(345, .53 * vh);
    const center = .54 * vh;
    assert.equal(revealAt(center - height / 2, height, vh), 1);
    assert.equal(revealAt(center + height / 2, height, vh), 0);
    assert.equal(revealAt(center, height, vh), .5);
    assert.equal(revealAt(center - height, height, vh), 1);
  }
});

test('reveals never overlap a third image even when a caption is unusually short', () => {
  for (let top = -400; top < 950; top += 5) {
    const current = revealAt(top, 180, 1080);
    const next = revealAt(top + 180, 180, 1080);
    assert.ok(next === 0 || current === 1);
  }
});

const require = createRequire(import.meta.url);
const { approach, boot, stone } = require('../src/components/studio/hike.ts');
const { flightLegs } = require('../src/components/studio/flight.ts');
const { endingLight, endingScene } = require('../src/components/studio/studio-scroll.ts');
const { openingLight } = require('../src/lib/studio-location.ts');

test('unsaved homepage visits use the local clock and manual choices take priority', () => {
  for (let hour = 0; hour < 24; hour++) {
    assert.equal(openingLight(hour, null, true), hour < 6 || hour >= 18 ? 'evening' : 'day');
    assert.equal(openingLight(hour, 'day', true), 'day');
    assert.equal(openingLight(hour, 'evening', true), 'evening');
    assert.equal(openingLight(hour, null, false), 'day');
  }
});

test('daylight passes through golden hour into night, night fades into sunrise', () => {
  assert.deepEqual(endingLight(0, false), { golden: 0, night: 0 });
  assert.deepEqual(endingLight(1, false), { golden: 1, night: 1 });
  assert.deepEqual(endingLight(0, true), { golden: 1, night: 1 });
  assert.deepEqual(endingLight(1, true), { golden: 1, night: 0 });
  assert.ok(endingLight(.47, false).night < .05 && endingLight(.47, false).golden === 1);
  for (const dawn of [true, false]) {
    for (let i = 1; i <= 100; i++) {
      const delta = endingLight(i / 100, dawn).night - endingLight((i - 1) / 100, dawn).night;
      assert.ok(dawn ? delta <= 0 : delta >= 0);
    }
  }
});

test('the inscription follows the mountains, the changing light and the signature in both directions', () => {
  for (const dawn of [false, true]) {
    const phases = [];
    for (let i = -10; i <= 110; i++) {
      const { inscription, night } = endingScene(i / 100, dawn);
      if (phases.at(-1) !== inscription) phases.push(inscription);
      if (inscription === 'worlds') assert.ok(dawn ? night <= .5 : night >= .2);
    }
    assert.deepEqual(phases, ['sky', 'mind', 'worlds', 'signed']);
    assert.deepEqual([1, .7, .5, 0].map(n => endingScene(n, dawn).inscription), phases.reverse());
    assert.equal(endingScene(.9, dawn).inscription, 'signed');
  }
});

test('the weight-bearing boot stays fixed, and the swinging boot lands exactly on the next stone', () => {
  for (let i = 0; i < 13; i++) {
    const planted = i % 2 ? 1 : -1;
    assert.deepEqual(boot(i, planted), boot(i + .75, planted));
    const moving = boot(i + .5, -planted);
    assert.equal(moving.lift, 1);
    const landing = boot(i + 1, -planted);
    assert.equal(landing.y, stone(i + 1).y);
    assert.ok(Math.abs(boot(i + .99999, -planted).y - landing.y) < .001);
  }
});

test('both travelers advance continuously with perspective and the dog stays ahead', () => {
  let previous = approach(3, 0);
  for (let i = 1; i <= 100; i++) {
    const pair = approach(3, i / 100);
    assert.ok(pair.man > previous.man && pair.dog > previous.dog);
    assert.ok(stone(pair.dog).y < stone(pair.man).y);
    assert.ok(stone(pair.man).scale < stone(previous.man).scale);
    previous = pair;
  }
});

test('the long flight has three chapter crossings and a separate final turn in the margin', () => {
  for (const width of [320, 390, 760, 1280, 1920]) {
    const gaps = [700, 2300, 3020];
    const legs = flightLegs(width, width * .06, gaps, 3700);
    assert.equal(legs.length, 8);
    for (const [i, leg] of legs.entries()) {
      assert.ok(leg.to > leg.from);
      assert.equal(leg.from, i === 0 ? 0 : legs[i - 1].to);
      assert.ok(!leg.path.includes('NaN'));
      if (i % 2 && i < 7) assert.equal((leg.from + leg.to) / 2, gaps[(i - 1) / 2]);
    }
    assert.equal(legs[6].crossing, false);
    assert.ok(legs[6].path.startsWith('L'));
  }
});

const { projectContour } = require('../src/components/studio/cut-paper.ts');
test('the project window stays closed and continuous at every step in both directions', () => {
  assert.equal(projectContour(-1),projectContour(0));
  assert.equal(projectContour(3),projectContour(2));
  let previous;
  for (let i=0;i<=200;i++){
    const path=projectContour(i/100);
    assert.match(path,/^M[\d.-]+ [\d.-]+ C[\d. -]+ Z$/);
    const coords=path.match(/-?\d+\.\d+/g).map(Number);
    assert.equal(coords.length,26);
    assert.deepEqual(coords.slice(0,2),coords.slice(-2));
    assert.ok(coords.every(Number.isFinite));
    if (previous) assert.ok(coords.every((c,j)=>Math.abs(c-previous[j])<.32));
    assert.equal(path,projectContour(2-(200-i)/100));
    previous=coords;
  }
});

const { hikingPose, advanceTrail, createHike } = require('../src/components/studio/hike.ts');
test('each step pairs the leading foot with the opposite shoulder and hand',()=>{
  for(let i=0;i<=13;i++){
    const front=i%2 ? 1 : -1;
    assert.ok(boot(i,front).y < boot(i,-front).y);
    const a=hikingPose(i,front), b=hikingPose(i,-front);
    assert.equal(a.footLead,b.handLead);
    assert.ok(a.shoulder+a.reach>b.shoulder+b.reach+15);
    assert.ok(Math.sign(hikingPose(i+.5,1).load)===front);
  }
  for (let i=0;i<1300;i++) {
    const a=hikingPose(i/100,1), b=hikingPose(i/100,-1);
    assert.ok(Math.abs(a.handLead-b.footLead)<1e-7);
    assert.ok(Math.abs(a.reach+b.reach-48)<1e-7);
  }
});
test('a large scroll respects the walking cadence and reversing finishes the current stride',()=>{
  for (const hz of [24,30,60,120]){
    let step = 0;
    for (let i = 0; i < hz; i++) step = advanceTrail(step, 13, 1 / hz);
    assert.ok(step > 2 && step < 3);
    for (let i = 0; i < hz * 2; i++) {
      const next = advanceTrail(step, 2, 1 / hz);
      assert.ok(next >= step && (next - step) * hz <= 2.550001);
      step = next;
    }
    assert.equal(step, 3);
    assert.equal(advanceTrail(step, 0, 1 / hz), 3);
  }
});

test('neither traveler walks backwards during the entrance, fast reversals or the return to the top', () => {
  for (const hz of [24, 30, 60, 120]) {
    const hike = createHike();
    let pair = hike(0, 0);
    const move = (input, frames) => {
      for (let i = 0; i < frames; i++) {
        const next = hike(input, 1 / hz);
        assert.ok(next.man >= pair.man && next.dog >= pair.dog);
        assert.ok((next.man - pair.man) * hz <= 2.550001);
        assert.ok(next.dog > next.man);
        pair = next;
      }
    };
    move(1, hz);
    move(0, hz * 3);
    assert.equal(pair.man, 3);
    move(.7, hz);
    const landing = Math.ceil(pair.man);
    for (let i = hz; i >= 0; i--) move(.7 * i / hz, 1);
    move(0, hz * 2);
    assert.equal(pair.man, landing);
    const atRest = pair;
    for (const input of [.05, 0, .02, 0]) move(input, hz);
    assert.deepEqual(pair, atRest);
    move(1, hz * 6);
    assert.deepEqual(pair, approach(3, 1));
    move(0, hz * 6);
    assert.deepEqual(pair, approach(3, 1));
  }
});

test('a fresh entrance from below ignores the previous camera position', () => {
  const hike = createHike();
  let pair = hike(1, 0);
  assert.deepEqual(pair, approach(0, 0));
  for (let i = 1; i <= 180; i++) {
    const next = hike(Math.max(0, 1 - i / 120), 1 / 60);
    assert.ok(next.man >= pair.man && next.dog >= pair.dog);
    pair = next;
  }
  assert.deepEqual(pair, approach(3, 0));
});
