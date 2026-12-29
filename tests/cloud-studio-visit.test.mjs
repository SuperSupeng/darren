import assert from 'node:assert/strict';
import test from 'node:test';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const T=require('three');
const {Kit}=require('../src/components/cloud-studio/scene/kit.ts');
const {VisitController}=require('../src/components/cloud-studio/scene/VisitController.ts');
const {FirstPerson}=require('../src/components/cloud-studio/scene/FirstPerson.ts');

function fixture({walk=true,reduced=false,visible=true,realWalking=false}={}){
  const previous={window:globalThis.window,document:globalThis.document,HTMLElement:globalThis.HTMLElement};
  globalThis.window=new EventTarget();globalThis.document=new EventTarget();globalThis.HTMLElement=class {};
  const k=new Kit(), camera=new T.PerspectiveCamera(76,1.5,.2,360);
  camera.position.set(8.7,1.72,7.8);camera.lookAt(8.6,.88,8.9);
  const controls={target:new T.Vector3(0,0,0),enabled:!walk,enableDamping:true,update(){return false}};
  const walking=realWalking?FirstPerson(camera,new EventTarget(),()=>{},()=>api.interact()):{enabled:walk,enable(v){this.enabled=v},sync(){this.synced=true}};
  walking.enable(walk);
  let tea='empty',page=0,turning=false,exploded=false,angle=0,pours=0,mode=walk,zone='overview',state;
  const props={tea:{get teaState(){return tea},pourTea(){if(tea==='empty'){tea='pouring';pours++}},resetTea(){tea='empty'},update(_t,_dt,immediate){if(immediate&&tea==='pouring')tea='served'}},book:{get bookPage(){return page},get bookTurning(){return turning},turnPage(d){turning=true;page=(page+(d<0?2:1))%3},resetBook(){page=0;turning=false},update(_dt,immediate){if(immediate)turning=false}},model:{get exploded(){return exploded},get modelAngle(){return angle},setExploded(v){exploded=v},rotateModel(d){angle+=d},resetModel(){exploded=false;angle=0},update(){}}};
  const api=VisitController(k,camera,controls,walking,props,{walk:()=>mode,reduced:()=>reduced,zone:()=>zone,select:z=>zone=z,visible:()=>visible,notify:s=>state=s,request(){}});
  return {api,camera,controls,walking,props,get state(){return state},get pours(){return pours},mode(v){mode=v},cleanup(){api.dispose();if(realWalking)walking.dispose();k.dispose();Object.assign(globalThis,previous)}};
}

test('walk actions require proximity, facing and an unobstructed view',()=>{
  for(const setup of [{visible:false},{}]){const f=fixture(setup);try{if(setup.visible!==false)f.camera.position.set(0,1.72,0);f.api.update(.016);f.api.start('tea');assert.equal(f.api.active,null)}finally{f.cleanup()}}
  const f=fixture();try{f.api.update(.016);assert.equal(f.api.nearby,'tea');f.api.start('tea');assert.equal(f.api.active,'tea');assert.equal(f.walking.enabled,false)}finally{f.cleanup()}
});

test('leaving an activity restores pose and movement even while entering or pouring',()=>{
  for(const pouring of [false,true]){const f=fixture();try{const original=f.camera.position.clone(),q=f.camera.quaternion.clone();f.api.update(.016);f.api.start('tea');if(pouring){f.api.update(1);f.api.command('primary');assert.equal(f.pours,1)}f.api.end(true);assert.equal(f.api.active,null);assert.ok(f.camera.position.distanceTo(original)<1e-9);assert.ok(f.camera.quaternion.angleTo(q)<1e-7);assert.equal(f.camera.fov,76);assert.equal(f.walking.enabled,true);assert.equal(f.state.busy,false)}finally{f.cleanup()}}
});

test('busy actions reject duplicate input and reduced motion enters without a lingering transition',()=>{
  const f=fixture({reduced:true});try{f.api.update(.016);f.api.start('tea');assert.equal(f.state.busy,false);f.api.command('primary');f.api.command('primary');assert.equal(f.pours,1);assert.equal(f.state.busy,true);f.props.tea.update(0,0,true);f.api.update(.016);assert.equal(f.state.tea,'served');assert.equal(f.state.busy,false)}finally{f.cleanup()}
});

test('website inspection can be cancelled before changing modes without saving the inspection pose',()=>{
  const f=fixture({walk:false});try{const original=f.camera.position.clone();f.api.start('model');f.api.update(1);f.api.command('primary');assert.equal(f.state.exploded,true);f.api.command('next');assert.ok(f.state.angle>0);f.api.end(true);f.mode(true);assert.ok(f.camera.position.distanceTo(original)<1e-9);assert.equal(f.api.cameraOwned,false);assert.equal(f.controls.minDistance,3.5)}finally{f.cleanup()}
});

test('tea only pours on its primary action, not on page or model commands',()=>{
  const f=fixture({walk:false,reduced:true});try{f.api.start('tea');for(const command of ['previous','next','reset'])f.api.command(command);assert.equal(f.pours,0);f.api.command('primary');assert.equal(f.pours,1)}finally{f.cleanup()}
});

test('portrait inspection framing uses the viewport even when the old detail canvas is wide',()=>{
  const f=fixture({walk:false,reduced:true});try{globalThis.window.innerWidth=390;globalThis.window.innerHeight=844;f.api.start('book');assert.equal(f.camera.fov,58);assert.ok(f.camera.position.distanceTo(new T.Vector3(-8.8,.95,-2.4))>1.8);assert.equal(f.controls.maxDistance,3.8)}finally{f.cleanup()}
});

test('one E press enters reduced-motion walking inspection without also turning a page',()=>{
  const f=fixture({realWalking:true,reduced:true});try{
    f.camera.position.set(-7.2,1.72,-2.4);f.camera.lookAt(-8.8,1.03,-2.4);f.api.update(.016);assert.equal(f.api.nearby,'book');
    const press=()=>{const event=new Event('keydown',{cancelable:true});Object.defineProperty(event,'code',{value:'KeyE'});window.dispatchEvent(event)};
    press();assert.equal(f.api.active,'book');assert.equal(f.state.page,0);assert.equal(f.state.busy,false);
    press();assert.equal(f.state.page,1);
  }finally{f.cleanup()}
});
