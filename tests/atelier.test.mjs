import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';

const require = createRequire(import.meta.url);
const { deskCopy, division, draftLetter, readView, stations, topics } = require('../src/components/cloud-studio/workbench.ts');
const { createEmailHref } = require('../src/lib/contact.ts');
const { makeFrame } = require('../src/components/cloud-studio/scene/DeskPavilion.ts');
const { Kit } = require('../src/components/cloud-studio/scene/kit.ts');
const { Box3 } = require('three');

test('all five desk objects and courtyard support deep links, unknown anchors are harmless', () => {
  for (const name of [...stations,'courtyard']) assert.equal(readView('#'+name), name);
  for (const hash of ['', '#bad', '#main-content']) assert.equal(readView(hash), 'desk');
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

const { PerspectiveCamera, Vector3 } = require('three');
const { anchors, deskPose } = require('../src/components/cloud-studio/scene/TimberRoom.ts');
function project(aspect,lens,focus) {
  const {eye,aim,fov}=deskPose(aspect,lens,focus);
  const camera=new PerspectiveCamera(fov,aspect,.035,32);
  camera.position.copy(eye);
  camera.lookAt(aim);
  camera.updateMatrixWorld();
  return Object.fromEntries(stations.map(key=>[key,new Vector3(...anchors[key]).project(camera)]));
}

test('the five objects start on screen at desktop sizes and remain beside their dialogs',()=>{
  for (const ratio of [1.51,1.6,16/9,2.15]) {
    const points=project(ratio);
    for (const id of stations) {
      assert.ok(Math.abs(points[id].x)<.92 && Math.abs(points[id].y)<.78,id);
      const {x,y,z}=project(ratio,undefined,id)[id];
      assert.ok(x<.87 && x>-.87 && Math.abs(y)<.55 && Math.abs(z)<1,id);
      assert.equal(x<0,id==='agents'||id==='library');
    }
  }
});

test('dragging the phone view can bring each desk object within thumb reach',()=>{
  for(const aspect of [375/844,390/844,430/768]) {
    const reachable=new Set();
    for(let i=-10;i<=10;i++){
      for (const [id,p] of Object.entries(project(aspect,{pan:i/10,pitch:0,zoom:1}))) {
        if(Math.abs(p.x)<.8 && Math.abs(p.y)<.66 && Math.abs(p.z)<1) reachable.add(id);
      }
    }
    assert.deepEqual(reachable,new Set(stations));
  }
});

test('a model part opens its own station while unmarked furniture remains inert',()=>{
  const { Group,Mesh }=require('three');
  const { pickedStation }=require('../src/components/cloud-studio/scene/TimberRoom.ts');
  const room=new Group(), roof=new Group(), tile=new Mesh(), lamp=new Mesh();
  roof.userData.station='products';
  room.add(roof,lamp); roof.add(tile);
  assert.equal(pickedStation(tile),'products');
  assert.equal(pickedStation(lamp),null);
  assert.equal(pickedStation(null),null);
});
