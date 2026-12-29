import assert from 'node:assert/strict';
import test from 'node:test';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { canStand, moveOnFloor } = require('../src/components/cloud-studio/scene/walking.ts');
const { pixelRatio, VIEWS, LIMITS } = require('../src/components/cloud-studio/config.ts');
const { Kit } = require('../src/components/cloud-studio/scene/kit.ts');
const { Group, Box3, Vector3 } = require('three');

const follow = (start, route) => {
  let p = {x:start[0],z:start[1]}; assert.ok(canStand(p.x,p.z));
  for(const [x,z] of route) {p=moveOnFloor(p.x,p.z,x-p.x,z-p.z);assert.ok(Math.hypot(p.x-x,p.z-z)<.03, `Route stops at ${p.x},${p.z}, wanted ${x},${z}`);}
  return p;
};

test('the entrance reaches every separate room and the tea pavilion by open doors', () => {
  const entry=[-3,9.45],garden=[[-2.75,9.1],[-2.75,6.4],[-4.1,6.4]],junction=[...garden,[-4.1,-1.4]];
  follow(entry,[...junction,[0,-1.4],[0,-3.5],[2.1,-3.5],[2.1,-9.4],[.25,-9.4]]);
  follow(entry,[...junction,[-4.1,-1.4],[-4.1,.8],[-6.4,.8],[-6.4,-2.4],[-7.2,-2.4]]);
  follow(entry,[...junction,[4.1,-1.4],[4.1,.8],[6.2,.8],[8.2,.8],[8.2,-1.1]]);
  follow(entry,[...garden,[-3.1,6.4],[4.1,6.4],[4.1,6.9],[6.6,6.9],[8.8,6.9],[8.8,7.8]]);
  follow(entry,[...garden,[-5.2,6],[-9.6,6],[-5.2,6],[-5.2,4.2],[-4.1,4.2]]);
});

test('the courtyard water, walls and furnishings cannot be crossed at large steps', () => {
  const water=moveOnFloor(0,6.4,0,-9); assert.ok(water.z>5.75 && water.z<5.9);
  const wall=moveOnFloor(-4.1,-2, -5,0); assert.ok(wall.x>-5.1 && wall.x<-4.9);
  const northWall=moveOnFloor(2,-1.4,0,-4); assert.ok(northWall.z>-2.5 && northWall.z<-2.3);
  const desk=moveOnFloor(2,-5.4,-7,0);assert.ok(desk.x>1.25&&desk.x<1.4);
  const console=moveOnFloor(.25,-9.4,0,-3); assert.ok(console.z>-9.85&&console.z<-9.7);
  for(const p of [water,wall,northWall,desk,console])assert.ok(canStand(p.x,p.z));
});

test('doorways remain passable while their sides and outer platform stop movement', () => {
  follow([-4.1,.8],[[-6.4,.8]]);follow([4.1,.8],[[6.4,.8]]);follow([0,-1.4],[[0,-3.5]]);
  const edge=moveOnFloor(0,10.4,0,40);assert.ok(edge.z>10.7&&edge.z<10.9);
  const gate=moveOnFloor(2.2,9,0,3);assert.ok(gate.z<9.6);
  const screen=moveOnFloor(0,9.1,0,-6);assert.ok(screen.z>7.75&&screen.z<7.9);
  follow([-2.75,8.5],[[-2.75,6.4]]);
  const gardenWall=moveOnFloor(-10,8,-4,0);assert.ok(gardenWall.x>-10.8&&gardenWall.x<-10.6);
  assert.equal(canStand(20,0),false);assert.equal(canStand(-20,0),false);
});

test('tea approach has solid chair, couch and table boundaries', () => {
  follow([6.6,6.9],[[8.8,6.9],[8.8,7.8]]);
  const table=moveOnFloor(8.8,7.8,0,3);assert.ok(table.z>8.05&&table.z<8.2);
  const couch=moveOnFloor(8.8,7.8,3,0);assert.ok(couch.x>9.1&&couch.x<9.25);
});

test('quality caps resolution and the overview stays within orbit limits', () => {
  assert.equal(pixelRatio('low', 3, false), 1);
  assert.equal(pixelRatio('auto', 3, true), 1.25);
  assert.equal(pixelRatio('auto', 3, false), 1.5);
  assert.equal(pixelRatio('high', 3, false), 2);
  for (const view of Object.values(VIEWS)) assert.ok(Math.hypot(...view.offset) < LIMITS.maxDistance);
});

test('static batching preserves transformed world bounds while reducing draw objects', () => {
  const kit = new Kit(), root = new Group(), child = new Group();
  root.position.set(3, 2, -4); child.position.set(-2, 1, 3); child.rotation.y = .6; root.add(child);
  kit.block(child, [0, 0, 0], [2, 1, 3]); kit.block(child, [3, 2, 1], [1, 2, 1]);
  // Precise vertex bounds avoid the overestimate from rotating a rounded box’s local AABB.
  const before = new Box3().setFromObject(root, true); kit.batch(root);
  const after = new Box3().setFromObject(root, true); let meshes = 0; root.traverse(o => { if (o.isMesh) meshes++; });
  assert.equal(meshes, 1);
  assert.ok(before.getCenter(new Vector3()).distanceTo(after.getCenter(new Vector3())) < .00001);
  assert.ok(before.getSize(new Vector3()).distanceTo(after.getSize(new Vector3())) < .00001);
  kit.dispose();
});

test('the summit supports the full courtyard floor in every direction', () => {
  const {ridgeRadius}=require('../src/components/cloud-studio/scene/SummitGarden.ts');
  const radii=[];
  for(let i=0;i<512;i++) {
    const a=i*Math.PI/256, r=ridgeRadius(a);
    const reach=1/Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a)));
    assert.ok(r>12*reach);
    radii.push(r/reach);
  }
  assert.ok(Math.max(...radii)-Math.min(...radii)>1);
});

test('the curved tile bed and the roof use one mirrored profile with unit normals', () => {
  const { curlEaves }=require('../src/components/cloud-studio/scene/Eaves.ts');
  const { BufferGeometry,Float32BufferAttribute }=require('three');
  const profile=curlEaves(0,0,8,6);
  const geometry=new BufferGeometry();
  geometry.setAttribute('position',new Float32BufferAttribute([-4,3,3,0,3,3,4,3,3,4,3,0],3));
  geometry.setAttribute('normal',new Float32BufferAttribute([0,1,0,0,1,0,0,1,0,0,1,0],3));
  profile(geometry);
  const {position,normal}=geometry.attributes;
  assert.equal(position.getY(0),position.getY(2));
  assert.equal(position.getY(1),3);
  assert.ok(position.getY(2)>position.getY(3) && position.getY(3)>3);
  for(let i=0;i<normal.count;i++) assert.ok(Math.abs(new Vector3().fromBufferAttribute(normal,i).length()-1)<1e-6);
  geometry.dispose();
});

test('maple sprays stay batched and falling leaves are deterministic at rest', () => {
  const { autumn }=require('../src/components/cloud-studio/scene/Autumn.ts');
  const { DynamicDrawUsage }=require('three');
  const kit=new Kit(), grove=autumn(kit);
  const meshes=grove.group.children.filter(m=>m.isMesh);
  assert.equal(meshes.length,4);
  const leaves=meshes.find(m=>m.instanceMatrix?.usage===DynamicDrawUsage);
  const start=leaves.instanceMatrix.array.slice();
  grove.update(2);
  assert.notDeepEqual(start,leaves.instanceMatrix.array);
  grove.update(0);
  assert.deepEqual(start,leaves.instanceMatrix.array);
  for(const mesh of meshes) if(mesh.isInstancedMesh) mesh.dispose();
  kit.dispose();
});
