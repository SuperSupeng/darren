import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { drawWood } from './woodTexture';
import type { Point } from '../config';

export function random(seed: number) {
  let value = seed >>> 0;
  return () => { value = (1664525 * value + 1013904223) >>> 0; return value / 4294967296; };
}

/** Shared geometry/material ownership; all scene resources are released together. */
export class Kit {
  geometries = new Set<T.BufferGeometry>();
  materials = new Set<T.Material>();
  textures = new Set<T.Texture>();
  rounded = new Map<string, T.BufferGeometry>();
  box = this.geometry(new T.BoxGeometry(1, 1, 1));
  cylinder = this.geometry(new T.CylinderGeometry(1, 1, 1, 48));
  sphere = this.geometry(new T.SphereGeometry(1, 32, 24));
  leaf = this.geometry(new T.IcosahedronGeometry(1, 1));
  palette = {
    stone: this.material('#bdbeb2', .92), edge: this.material('#727e73'), plaster: this.material('#e8e3d5', .94),
    wood: this.material('#494035', .74), woodVertical: this.material('#494035', .74), oak: this.material('#79634d', .48), dark: this.material('#242e2a', .55),
    green: this.material('#405c51', .82), leaf: this.material('#315445'), lightLeaf: this.material('#597a5a'),
    paper: this.material('#e9e3d6', .98), ceramic: this.ownMaterial(new T.MeshPhysicalMaterial({color:'#a5bcb1',roughness:.28,clearcoat:.3,clearcoatRoughness:.2,fog:false})), brass: this.material('#938365', .6, .46), clay: this.material('#a76b55', .65),
    teal: this.material('#32575b', .4), linen: this.material('#c7c1b1', .95),
    glow: this.material('#efce9e', .5, 0, '#ffba72', .8),
    mint: this.material('#abd5cc', .28, .25, '#7ac2b2', .3),
    glass: this.ownMaterial(new T.MeshStandardMaterial({ color: '#d3e2dd', roughness: .75, metalness: 0, transparent: true, opacity: .055, depthWrite: false, fog:false })),
  };
  prepareMaterials() {
    const rand = random(84);
    const wood = this.texture(drawWood,1024);
    wood.wrapS=T.RepeatWrapping;wood.wrapT=T.MirroredRepeatWrapping;
    const upright=wood.clone();upright.center.set(.5,.5);upright.rotation=Math.PI/2;this.textures.add(upright);this.palette.woodVertical.map=upright;this.palette.woodVertical.bumpMap=upright;this.palette.woodVertical.bumpScale=.0012;
    const grain = this.texture((ctx, s) => {
      ctx.fillStyle = '#a0a0a0';ctx.fillRect(0,0,s,s);
      for (let i=0;i<11000;i++) { const shade=100+Math.floor(rand()*90); ctx.fillStyle=`rgb(${shade},${shade},${shade})`;ctx.fillRect(rand()*s,rand()*s,1,1); }
    });
    const weave = this.texture((ctx,s)=> {
      ctx.fillStyle='#eee9de';ctx.fillRect(0,0,s,s);ctx.lineWidth=1;
      for(let i=0;i<s;i+=3){ctx.strokeStyle=i%2?'#ded9ce':'#c8c3b9';ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i,s);ctx.stroke();ctx.strokeStyle='#faf6ed88';ctx.beginPath();ctx.moveTo(0,i);ctx.lineTo(s,i);ctx.stroke();}
    });
    weave.wrapS=weave.wrapT=T.RepeatWrapping;weave.repeat.set(3,3);
    const woodRoughness=this.texture((ctx,s)=>{
      ctx.fillStyle='#d0d0d0';ctx.fillRect(0,0,s,s);
      for(let i=0;i<60;i++){const y=rand()*s;ctx.strokeStyle=i%3?'#bcbcbc35':'#e9e9e952';ctx.lineWidth=2+rand()*5;ctx.beginPath();ctx.moveTo(0,y);ctx.bezierCurveTo(s*.3,y+8,s*.7,y-5,s,y+3);ctx.stroke();}
    });woodRoughness.colorSpace=T.NoColorSpace;
    for(const material of [this.palette.oak,this.palette.wood,this.palette.woodVertical]) { material.roughnessMap=woodRoughness; }
    for(const material of [this.palette.oak,this.palette.wood]) { material.map=wood;material.bumpMap=wood;material.bumpScale=.0016; }
    this.palette.stone.bumpMap=grain;this.palette.stone.bumpScale=.007;
    const lime=this.texture((ctx,s)=>{
      ctx.fillStyle='#f2f0e9';ctx.fillRect(0,0,s,s);
      for(let i=0;i<90;i++){
        const x=rand()*s,y=rand()*s,r=20+rand()*75;
        const wash=ctx.createRadialGradient(x,y,0,x,y,r);wash.addColorStop(0,i%3?'#8e91860c':'#ffffff17');wash.addColorStop(1,'#96998d00');
        ctx.fillStyle=wash;ctx.fillRect(x-r,y-r,r*2,r*2);
      }
      for(let i=0;i<17000;i++){ctx.fillStyle=i%3?'#717b6d0a':'#ffffff20';ctx.fillRect(rand()*s,rand()*s,.5+rand()*1.4,.5+rand());}
    },512);
    this.palette.plaster.map=lime;this.palette.plaster.bumpMap=lime;this.palette.plaster.bumpScale=.0035;
    for(const material of [this.palette.linen,this.palette.green]) {material.map=weave;material.bumpMap=weave;material.bumpScale=.004;}
    this.palette.linen.roughness=.97;this.palette.linen.roughnessMap=null;
    const glaze=this.texture((ctx,s)=>{
      ctx.fillStyle='#f4f4ef';ctx.fillRect(0,0,s,s);
      for(let i=0;i<24;i++){const x=rand()*s,y=rand()*s,r=12+rand()*55;const tint=ctx.createRadialGradient(x,y,0,x,y,r);tint.addColorStop(0,'#9bb4a814');tint.addColorStop(1,'#9bb4a800');ctx.fillStyle=tint;ctx.fillRect(x-r,y-r,r*2,r*2);}
    });
    this.palette.ceramic.map=glaze;this.palette.ceramic.roughness=.23;this.palette.ceramic.clearcoat=.42;this.palette.ceramic.clearcoatRoughness=.23;this.palette.ceramic.envMapIntensity=2.2;
  }
  geometry<G extends T.BufferGeometry>(geometry: G): G { this.geometries.add(geometry); return geometry; }
  ownMaterial<M extends T.Material>(material: M): M { this.materials.add(material); return material; }
  material(color: string, roughness = .8, metalness = 0, emissive = '#000000', emissiveIntensity = 0) {
    // Keep the compact garden crisp in a distant overview; Atmosphere owns the fogged mountain layers.
    return this.ownMaterial(new T.MeshStandardMaterial({ color, roughness, metalness, emissive, emissiveIntensity, fog:false }));
  }
  texture(draw: (ctx: CanvasRenderingContext2D, size: number) => void, size = 256) {
    const canvas = document.createElement('canvas'); canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas is unavailable');
    draw(ctx, size);
    const texture = new T.CanvasTexture(canvas); texture.colorSpace = T.SRGBColorSpace; texture.anisotropy = 4;
    this.textures.add(texture); return texture;
  }
  mesh(parent: T.Object3D, geometry: T.BufferGeometry, material: T.Material, at: Point, size: Point = [1, 1, 1]) {
    const mesh = new T.Mesh(geometry, material); mesh.position.set(...at); mesh.scale.set(...size);
    mesh.castShadow = !material.transparent; mesh.receiveShadow = true; parent.add(mesh); return mesh;
  }
  block(parent: T.Object3D, at: Point, size: Point, material = this.palette.oak) {
    const radius = Math.min(.035, Math.min(...size) * .18), key = size.join(',');
    let geometry = this.rounded.get(key);
    if (!geometry) { geometry=this.geometry(new RoundedBoxGeometry(...size,1,radius));this.rounded.set(key,geometry); }
    return this.mesh(parent, geometry, material===this.palette.wood && size[1]>size[0]*2 && size[1]>size[2]*2?this.palette.woodVertical:material, at);
  }
  /** Joined furniture boards keep an exact contact plane, with fine seams and waxed edge light. */
  timberTop(parent: T.Object3D, at: Point, size: Point, material: T.MeshStandardMaterial = this.palette.oak) {
    const group=new T.Group();parent.add(group);group.position.set(...at);
    const [width,thickness,depth]=size,skin=Math.min(.014,thickness*.25);
    this.block(group,[0,-skin/2,0],[width,thickness-skin,depth],material);
    const finishes=[.975,1.015,.995].map(tone=>this.ownMaterial(new T.MeshPhysicalMaterial({
      color:material.color.clone().multiplyScalar(tone),map:material.map,bumpMap:material.bumpMap,bumpScale:.0012,
      roughness:.43+(.995-tone)*.5,roughnessMap:material.roughnessMap,clearcoat:.2,clearcoatRoughness:.36,envMapIntensity:1.4,anisotropy:.25,fog:false,
    })));
    const rows=Math.max(3,Math.round(depth/.24)),pitch=depth/rows;
    for(let row=0;row<rows;row++){
      const geometry=this.geometry(new RoundedBoxGeometry(width-.006,skin,pitch-.0018,1,.003));
      const uv=geometry.getAttribute('uv');
      for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*.83+(row%3)*.055,uv.getY(i)*.16+row*.115);
      this.mesh(group,geometry,finishes[row%3],[0,thickness/2-skin/2,(row+.5)*pitch-depth/2]);
    }
    return group;
  }
  /** World-scaled grain follows the length of a board; each cut samples a different part of the timber. */
  timberBoard(parent: T.Object3D, at: Point, size: Point, material: T.MeshStandardMaterial, cut: number) {
    const mesh=this.block(parent,at,size,material), geometry=this.geometry(mesh.geometry.clone());
    mesh.geometry=geometry;
    const p=geometry.getAttribute('position'),n=geometry.getAttribute('normal'),uv=geometry.getAttribute('uv');
    const alongX=size[0]>=size[2],offset=(cut*.61803398875)%1;
    for(let i=0;i<p.count;i++){
      const length=alongX?p.getX(i):p.getZ(i),cross=Math.abs(n.getY(i))>.5?(alongX?p.getZ(i):p.getX(i)):p.getY(i);
      uv.setXY(i,length/3.2+offset,cross/1.1+(cut*.38196601125)%1);
    }
    return mesh;
  }
  rod(parent: T.Object3D, from: Point, to: Point, radius: number, material = this.palette.wood) {
    const a = new T.Vector3(...from), b = new T.Vector3(...to), delta = b.clone().sub(a);
    const mesh = this.mesh(parent, this.cylinder, material===this.palette.wood?this.palette.woodVertical:material, a.clone().add(b).multiplyScalar(.5).toArray() as Point, [radius, delta.length(), radius]);
    mesh.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), delta.normalize()); return mesh;
  }
  /** Merge only a completed static group, leaving animated sub-components separate. */
  batch(root: T.Group, profiles?: WeakMap<T.Object3D, (geometry:T.BufferGeometry)=>void>) {
    root.updateMatrixWorld(true);
    const buckets = new Map<T.Material, T.BufferGeometry[]>();
    const inverse = root.matrixWorld.clone().invert();
    const meshes: T.Mesh[] = [];
    root.traverse(object => {
      if (!(object instanceof T.Mesh) || Array.isArray(object.material) || object.material.transparent) return;
      const geometry = (object.geometry.index ? object.geometry.toNonIndexed() : object.geometry.clone()).applyMatrix4(inverse.clone().multiply(object.matrixWorld));
      profiles?.get(object)?.(geometry);
      // Convert to the same attributes before merging boxes, cylinders and spheres.
      for (const attribute of Object.keys(geometry.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(attribute)) geometry.deleteAttribute(attribute);
      const bucket = buckets.get(object.material) ?? []; bucket.push(geometry); buckets.set(object.material, bucket); meshes.push(object);
    });
    for (const [material, parts] of buckets) {
      const merged = mergeGeometries(parts, false);
      if (!merged) throw new Error('Static scene geometry could not be merged');
      this.mesh(root, this.geometry(merged), material, [0, 0, 0]);
      parts.forEach(part => part.dispose());
    }
    meshes.forEach(mesh => mesh.removeFromParent());
  }
  contact(parent: T.Object3D, at: Point, width: number, depth: number, opacity = .22) {
    const texture = this.texture((ctx,s)=> {const gradient=ctx.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);gradient.addColorStop(0,'rgba(20,24,19,1)');gradient.addColorStop(.45,'rgba(20,24,19,.55)');gradient.addColorStop(1,'rgba(20,24,19,0)');ctx.fillStyle=gradient;ctx.fillRect(0,0,s,s);},64);
    const material=this.ownMaterial(new T.MeshBasicMaterial({map:texture,transparent:true,opacity,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,fog:false}));
    const shadow=this.mesh(parent,this.geometry(new T.PlaneGeometry(width,depth)),material,at);shadow.rotation.x=-Math.PI/2;shadow.castShadow=false;shadow.receiveShadow=false;shadow.userData.decorative=true;return shadow;
  }
  dispose() {
    this.geometries.forEach(item => item.dispose()); this.materials.forEach(item => item.dispose()); this.textures.forEach(item => item.dispose());
  }
}

export function chair(k: Kit, parent: T.Group, at: Point, angle = 0) {
  const g = new T.Group(); parent.add(g); g.position.set(...at); g.rotation.y = angle;g.scale.set(.86,1,.9);
  k.block(g, [0, .54, 0], [.73, .09, .72], k.palette.wood);
  k.mesh(g,k.geometry(new RoundedBoxGeometry(.69,.16,.67,3,.07)),k.palette.linen,[0,.64,0]);
  const seamPoints=Array.from({length:48},(_,i)=>{const a=i/48*Math.PI*2;return new T.Vector3(Math.sign(Math.cos(a))*Math.pow(Math.abs(Math.cos(a)),.3)*.315,.68,Math.sign(Math.sin(a))*Math.pow(Math.abs(Math.sin(a)),.3)*.305);});
  k.mesh(g,k.geometry(new T.TubeGeometry(new T.CatmullRomCurve3(seamPoints,true),64,.004,4,true)),k.palette.linen,[0,0,0]);
  // Slender open back and a restrained central splat keep the chair visually light.
  k.block(g, [0, 1.22, -.36], [.76, .065, .065], k.palette.wood);
  const splat = k.block(g, [0, .99, -.33], [.13, .43, .035], k.palette.wood); splat.rotation.x = -.08;
  k.block(g, [0, .78, -.32], [.61, .035, .04], k.palette.wood);
  for (const x of [-.28, .28]) {
    for (const z of [-.27, .27]) k.rod(g, [x*1.16, 0, z*1.18], [x, .54, z], .033);
    k.rod(g,[x,.55,-.29],[x,1.17,-.36],.024);
    k.rod(g,[x,.26,-.27],[x,.26,.27],.015);
  }
  k.contact(g,[0,.012,0],1.15,1.05,.18);
  return g;
}

export function cup(k: Kit, parent: T.Group, at: Point) {
  const cupGroup=new T.Group();cupGroup.position.set(...at);cupGroup.scale.set(.7,1,.7);parent.add(cupGroup);
  const profile = [[.078,-.1],[.095,-.09],[.111,.055],[.109,.096],[.096,.1],[.093,.065],[.077,-.073]].map(([x,y])=>new T.Vector2(x,y));
  k.mesh(cupGroup,k.geometry(new T.LatheGeometry(profile,48)),k.palette.ceramic,[0,0,0]);
  k.mesh(cupGroup, k.cylinder, k.palette.wood, [0, .065, 0], [.094, .005, .094]);
  const handle = k.mesh(cupGroup, k.geometry(new T.TorusGeometry(.07, .022, 12, 40)), k.palette.ceramic, [.12, 0, 0]);
  return handle;
}
