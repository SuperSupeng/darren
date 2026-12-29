import * as T from 'three';
import { Kit, random } from './kit';
import { GALLERY_POSTS, MOON_GATE } from './gardenPlan';
import type { Point } from '../config';

/** Garden partitions are pierced geometry: each opening gives a real, changing view. */
export function createGardenArchitecture(k: Kit) {
  const group = new T.Group(); group.name = 'GardenWallsAndTurningGallery';
  const rand = random(319);
  const plaster = k.ownMaterial(k.palette.plaster.clone()); plaster.color.set('#d8d6c5');
  plaster.map = k.texture((ctx, size) => {
    ctx.fillStyle = '#f0eee6'; ctx.fillRect(0,0,size,size);
    const weather = ctx.createLinearGradient(0,0,0,size);
    weather.addColorStop(0,'#77796c44'); weather.addColorStop(.14,'#a5a58b16'); weather.addColorStop(.55,'#eeede400'); weather.addColorStop(1,'#b8b5a31c');
    ctx.fillStyle=weather; ctx.fillRect(0,0,size,size);
    for(let i=0;i<18000;i++) { ctx.fillStyle=rand()>.5?'#fffef70c':'#6669580b'; ctx.fillRect(rand()*size,rand()*size,1+rand()*2,1+rand()*2); }
  },512);
  plaster.bumpScale=.0025;
  const stone=k.material('#82887b',.94), stoneLight=k.material('#a4aa9a',.95);
  stone.bumpMap=k.palette.stone.bumpMap; stone.bumpScale=.007;
  stoneLight.bumpMap=k.palette.stone.bumpMap; stoneLight.bumpScale=.0035;
  const tile=k.material('#47544d',.97), tileEdge=k.material('#606d61',.96);
  tile.side=T.DoubleSide;
  const timber=k.ownMaterial(k.palette.wood.clone()); timber.color.set('#4c4b3d'); timber.roughness=.86;
  const lattice=k.material('#636f62',.92);
  const paper=k.material('#e6ddc3',.88,0,'#ffe1b2',.2);
  paper.map=k.texture((ctx,size)=>{
    const pixels=ctx.createImageData(size,size),data=pixels.data;
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){
      const t=y/(size-1),rib=Math.pow(.5+.5*Math.cos(x/size*Math.PI*16),12);
      const value=.77+.2*Math.sin(t*Math.PI)-.055*rib+(rand()-.5)*.025;
      const index=(y*size+x)*4;data[index]=255*value;data[index+1]=251*value;data[index+2]=239*value;data[index+3]=255;
    }
    ctx.putImageData(pixels,0,0);ctx.strokeStyle='#998b6720';ctx.lineWidth=.45;
    for(let i=0;i<180;i++){const x=rand()*size,y=rand()*size;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+rand()*5,y+rand()*2);ctx.stroke();}
  },256);paper.emissiveMap=paper.map;paper.bumpMap=paper.map;paper.bumpScale=.0012;
  const cylinder=k.geometry(new T.CylinderGeometry(1,1,1,8));
  function rod(parent:T.Group,from:Point,to:Point,radius:number,material=tileEdge) {
    const a=new T.Vector3(...from), b=new T.Vector3(...to), delta=b.clone().sub(a);
    const mesh=k.mesh(parent,cylinder,material,a.clone().add(b).multiplyScalar(.5).toArray() as Point,[radius,delta.length(),radius]);
    mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize()); return mesh;
  }
  function flatBar(parent:T.Group,a:[number,number],b:[number,number],z:number,width=.024,material=lattice) {
    const dx=b[0]-a[0],dy=b[1]-a[1];
    const mesh=k.block(parent,[(a[0]+b[0])/2,(a[1]+b[1])/2,z],[width,Math.hypot(dx,dy),.05],material);
    mesh.rotation.z=-Math.atan2(dx,dy);
  }
  function wallMesh(parent:T.Group,shape:T.Shape,thickness=.23,roundOpenings:[number,number,number][] = []) {
    const geo=k.geometry(new T.ExtrudeGeometry(shape,{depth:thickness,bevelEnabled:false,curveSegments:48}));
    geo.computeBoundingBox();
    const box=geo.boundingBox!, positions=geo.getAttribute('position'), uv=geo.getAttribute('uv');
    for(let i=0;i<positions.count;i++) uv.setXY(i,(positions.getX(i)-box.min.x)/(box.max.x-box.min.x),positions.getY(i)/2.6);
    const normals=geo.getAttribute('normal');
    for(let i=0;i<positions.count;i++)if(Math.abs(normals.getZ(i))<.01)for(const [cx,cy,radius] of roundOpenings){
      const dx=cx-positions.getX(i),dy=cy-positions.getY(i),length=Math.hypot(dx,dy);
      if(Math.abs(length-radius)<.002)normals.setXYZ(i,dx/length,dy/length,0);
    }
    k.mesh(parent,geo,plaster,[0,0,-thickness/2]);
  }
  function cap(parent:T.Group,a:number,b:number,y:number) {
    // Two slender tile slopes and a narrow ridge, without a heavy ornamental cornice.
    const width=b-a+.12, center=(a+b)/2;
    for(const side of [-1,1]) {
      const slope=k.block(parent,[center,y+.035,side*.105],[width,.055,.235],tile); slope.rotation.x=side*.22;
      k.block(parent,[center,y+.012,side*.22],[width+.035,.045,.045],tileEdge);
      for(let x=a-.015;x<b+.04;x+=.19) rod(parent,[x,y+.089,0],[x,y+.042,side*.23],.011,tileEdge);
    }
    k.block(parent,[center,y+.092,0],[width+.02,.045,.065],tile);
  }
  function rectangleHole(shape:T.Shape,x:number,y:number,w:number,h:number) {
    const hole=new T.Path(); hole.moveTo(x-w/2,y-h/2); hole.lineTo(x-w/2,y+h/2); hole.lineTo(x+w/2,y+h/2); hole.lineTo(x+w/2,y-h/2); hole.closePath(); shape.holes.push(hole);
  }
  function squareWindow(parent:T.Group,cx:number,cy:number,w:number,h:number,pattern:number) {
    for(const face of [-1,1]) {
      const z=face*.136;
      for(const x of [cx-w/2,cx+w/2]) k.block(parent,[x,cy,z],[.06,h+.1,.055],stone);
      for(const y of [cy-h/2,cy+h/2]) k.block(parent,[cx,y,z],[w+.1,.06,.055],stone);
    }
    const x0=cx-w/2,x1=cx+w/2,y0=cy-h/2,y1=cy+h/2;
    if(pattern===0) {
      // A fine central diamond, joined to the outer frame by a second rhythm.
      flatBar(parent,[cx,y0],[x1,cy],0); flatBar(parent,[x1,cy],[cx,y1],0);
      flatBar(parent,[cx,y1],[x0,cy],0); flatBar(parent,[x0,cy],[cx,y0],0);
      for(const side of [-1,1]) {
        flatBar(parent,[cx+side*w*.25,y0],[cx+side*w*.25,y1],0,.018);
        flatBar(parent,[x0,cy+side*h*.25],[x1,cy+side*h*.25],0,.018);
      }
    } else {
      const r=w*.24;
      for(const side of [-1,1]) {
        flatBar(parent,[cx+side*r,cy-r],[cx+side*r,cy+r],0);
        flatBar(parent,[cx-r,cy+side*r],[cx+r,cy+side*r],0);
        flatBar(parent,[cx+side*r,y0],[cx+side*r,cy-r],0,.02);
        flatBar(parent,[cx-side*r,cy+r],[cx-side*r,y1],0,.02);
        flatBar(parent,[x0,cy+side*r],[cx-r,cy+side*r],0,.02);
        flatBar(parent,[cx+r,cy-side*r],[x1,cy-side*r],0,.02);
      }
    }
  }

  const moon=new T.Group(); moon.position.z=MOON_GATE.z; group.add(moon);
  const {x:cx,left,right,gap}=MOON_GATE, radius=1.25, cy=1.25;
  const start=Math.PI+Math.acos(gap/radius), end=-Math.acos(gap/radius);
  const foot=cy-Math.sqrt(radius*radius-gap*gap);
  const wall=new T.Shape(); wall.moveTo(left,0); wall.lineTo(cx-gap,0); wall.lineTo(cx-gap,foot);
  wall.absarc(cx,cy,radius,start,end,true); wall.lineTo(cx+gap,0); wall.lineTo(right,0); wall.lineTo(right,2.65); wall.lineTo(left,2.65); wall.closePath();
  rectangleHole(wall,1.35,1.48,1.3,1.06); wallMesh(moon,wall,.23,[[cx,cy,radius]]);
  squareWindow(moon,1.35,1.48,1.3,1.06,0);
  const arcPoints=Array.from({length:81},(_,i)=>{
    const angle=start+(end-start)*i/80; return new T.Vector3(cx+Math.cos(angle)*(radius+.045),cy+Math.sin(angle)*(radius+.045),0);
  });
  for(const face of [-1,1]) {
    const ring=k.geometry(new T.TubeGeometry(new T.CatmullRomCurve3(arcPoints),80,.038,6,false));
    k.mesh(moon,ring,stoneLight,[0,0,face*.14]);
    for(const side of [-1,1]) k.block(moon,[cx+side*(gap+.035),foot/2,face*.14],[.075,foot+.04,.045],stoneLight);
  }
  for(const [a,b] of [[left,cx-gap-.045],[cx+gap+.045,right]]) {
    k.block(moon,[(a+b)/2,.105,0],[b-a,.21,.255],stone);
    k.block(moon,[(a+b)/2,.23,0],[b-a,.035,.265],stoneLight);
  }
  cap(moon,left,right,2.65);

  // This is an internal garden screen, so the openings reveal planting beyond it.
  const west=new T.Group(); west.position.set(-11.1,0,6.3); west.rotation.y=Math.PI/2; group.add(west);
  const screen=new T.Shape(); screen.moveTo(-3,0); screen.lineTo(3,0); screen.lineTo(3,2.3); screen.lineTo(-3,2.3); screen.closePath();
  for(const x of [-2.02,2.02]) rectangleHole(screen,x,1.43,.93,1.02);
  const round=new T.Path(); round.absarc(0,1.43,.55,0,Math.PI*2,true); screen.holes.push(round); wallMesh(west,screen,.23,[[0,1.43,.55]]);
  squareWindow(west,-2.02,1.43,.93,1.02,0); squareWindow(west,2.02,1.43,.93,1.02,1);
  for(const face of [-1,1]) k.mesh(west,k.geometry(new T.TorusGeometry(.565,.035,6,48)),stone,[0,1.43,face*.14]);
  for(const x of [-.27,0,.27]) {
    const half=Math.sqrt(.55*.55-x*x); flatBar(west,[x,1.43-half],[x,1.43+half],0,.02);
  }
  for(const y of [-.27,.27]) { const half=Math.sqrt(.55*.55-y*y); flatBar(west,[-half,1.43+y],[half,1.43+y],0,.02); }
  k.block(west,[0,.12,0],[6,.24,.255],stone); k.block(west,[0,.255,0],[6,.03,.27],stoneLight); cap(west,-3,3,2.3);

  // A low return wall places the tea tree within a garden rather than at a bare platform edge.
  const east=new T.Group();east.position.set(11.35,0,5.8);east.rotation.y=Math.PI/2;group.add(east);
  const eastShape=new T.Shape();eastShape.moveTo(-2.65,0);eastShape.lineTo(2.85,0);eastShape.lineTo(2.85,1.85);eastShape.lineTo(-2.65,1.85);eastShape.closePath();
  rectangleHole(eastShape,.25,1.14,1.25,.82);wallMesh(east,eastShape);
  squareWindow(east,.25,1.14,1.25,.82,1);
  k.block(east,[.1,.1,0],[5.5,.2,.255],stone);cap(east,-2.65,2.85,1.85);

  const gallery=new T.Group(); gallery.name='TurningGardenGallery'; group.add(gallery);
  for(const [x,z] of GALLERY_POSTS) {
    k.block(gallery,[x,1.47,z],[.095,2.84,.095],timber);
    k.block(gallery,[x,.13,z],[.19,.16,.19],stone);
    k.block(gallery,[x,2.75,z],[.2,.11,.16],timber);
  }
  // Benches stop before the bend and do not cross either passage.
  k.block(gallery,[-8.05,.45,5.2],[3.08,.09,.36],timber);
  for(const x of [-9.37,-8.05,-6.72]) {
    k.block(gallery,[x,.25,5.2],[.09,.35,.27],timber);
    k.block(gallery,[x,.7,5.08],[.045,.51,.055],timber);
  }
  k.block(gallery,[-8.05,.91,5.08],[3.08,.045,.06],timber);
  for(const z of [5.2,6.8]) k.block(gallery,[-7.57,2.78,z],[4.23,.13,.1],timber);
  for(const x of [-5.9,-4.5]) k.block(gallery,[x,2.78,4.95],[.1,.13,3.5],timber);
  for(let x=-9.85;x<-5.95;x+=.48) k.block(gallery,[x,2.865,6],[.045,.065,1.94],timber);
  for(let z=3.05;z<5.99;z+=.48) k.block(gallery,[-5.2,2.865,z],[1.94,.065,.045],timber);
  // A single joined hipped corner avoids two intersecting roof slabs at the turn.
  const roofPositions:number[]=[];
  function tri(a:Point,b:Point,c:Point) {
    const normal=new T.Vector3(...b).sub(new T.Vector3(...a)).cross(new T.Vector3(...c).sub(new T.Vector3(...a)));
    if(normal.y<0) roofPositions.push(...a,...c,...b); else roofPositions.push(...a,...b,...c);
  }
  function quad(a:Point,b:Point,c:Point,d:Point) {tri(a,b,c);tri(a,c,d);}
  const eave=2.94, ridge=3.24;
  quad([-10,eave,5],[-6.2,eave,5],[-6.2,ridge,6],[-10,ridge,6]);
  quad([-10,ridge,6],[-6.2,ridge,6],[-6.2,eave,7],[-10,eave,7]);
  quad([-6.2,eave,2.95],[-5.2,ridge,2.95],[-5.2,ridge,5],[-6.2,eave,5]);
  quad([-5.2,ridge,2.95],[-4.2,eave,2.95],[-4.2,eave,5],[-5.2,ridge,5]);
  const boundary:Point[]=[[-6.2,eave,5],[-5.2,ridge,5],[-4.2,eave,5],[-4.2,eave,6],[-4.2,eave,7],[-5.2,eave,7],[-6.2,eave,7],[-6.2,ridge,6]];
  for(let i=0;i<8;i++)tri([-5.2,ridge,6],boundary[i],boundary[(i+1)%8]);
  const roofGeo=k.geometry(new T.BufferGeometry());roofGeo.setAttribute('position',new T.Float32BufferAttribute(roofPositions,3));
  roofGeo.setAttribute('uv',new T.Float32BufferAttribute(roofPositions.flatMap((_,i)=>i%3===0?[roofPositions[i],roofPositions[i+2]]:[]),2));roofGeo.computeVertexNormals();
  k.mesh(gallery,roofGeo,tile,[0,0,0]);
  const rise=ridge-eave, top=.025;
  for(let x=-9.95;x<-6.2;x+=.19) for(const s of [-1,1])rod(gallery,[x,ridge+top,6],[x,eave+top,6+s],.014);
  for(let z=3.01;z<5;z+=.19) for(const s of [-1,1])rod(gallery,[-5.2,ridge+top,z],[-5.2+s,eave+top,z],.014);
  for(let t=.06;t<1;t+=.19) {
    rod(gallery,[-6.2+t,ridge+top,6],[-6.2+t,eave+rise*t+top,5+t],.014);
    rod(gallery,[-6.2+t,ridge+top,6],[-6.2+t,eave+top,7],.014);
    rod(gallery,[-5.2,ridge+top,5+t],[-6.2+t,eave+rise*t+top,5+t],.014);
    rod(gallery,[-5.2,ridge+top,5+t],[-4.2,eave+top,5+t],.014);
    rod(gallery,[-5.2+t,ridge-rise*t+top,6+t],[-5.2+t,eave+top,7],.014);
    rod(gallery,[-5.2+t,ridge-rise*t+top,6+t],[-4.2,eave+top,6+t],.014);
  }
  for(const [a,b] of [
    [[-10,eave,5],[-6.2,eave,5]],[[-6.2,eave,5],[-6.2,eave,2.95]],
    [[-4.2,eave,2.95],[-4.2,eave,7]],[[-4.2,eave,7],[-10,eave,7]],
    [[-10,ridge+.035,6],[-5.2,ridge+.035,6]],[[-5.2,ridge+.035,6],[-5.2,ridge+.035,2.95]],
    [[-5.2,ridge+.025,6],[-4.2,eave+.025,7]],
  ] as [Point,Point][]) rod(gallery,a,b,.035,tileEdge);

  const lanternProfile=Array.from({length:21},(_,i)=>{const t=i/20;return new T.Vector2(.08+.08*Math.pow(Math.sin(t*Math.PI),.82),t*.38-.19);});
  const lantern=k.geometry(new T.LatheGeometry(lanternProfile,40));
  const collar=k.geometry(new T.LatheGeometry([[.072,-.017],[.084,-.017],[.089,-.01],[.088,.01],[.079,.017],[.072,.017]].map(([r,y])=>new T.Vector2(r,y)),32));
  function addLantern(parent:T.Group,x:number,y:number,z:number){
    k.mesh(parent,lantern,paper,[x,y,z]);
    for(const sign of [-1,1]){
      k.mesh(parent,collar,timber,[x,y+sign*.19,z]);
      k.mesh(parent,k.geometry(new T.CylinderGeometry(.076,.083,.014,32)),timber,[x,y+sign*.215,z]);
    }
    for(let i=0;i<8;i++){
      const angle=i*Math.PI/4;
      const curve=new T.CatmullRomCurve3(lanternProfile.map(p=>new T.Vector3(x+Math.cos(angle)*(p.x+.002),y+p.y,z+Math.sin(angle)*(p.x+.002))));
      k.mesh(parent,k.geometry(new T.TubeGeometry(curve,20,.0024,4,false)),timber,[0,0,0]);
    }
  }
  for(const [x,z] of [[-8.5,6],[-5.2,4.1]]) {
    rod(gallery,[x,2.99,z],[x,2.69,z],.006,timber); addLantern(gallery,x,2.5,z);
  }
  // A visible, modest lantern gives the entrance its own pool of warm light.
  rod(group,[-1.27,2.34,7.56],[-1.27,2.34,7.92],.015,timber);
  rod(group,[-1.27,2.34,7.9],[-1.27,2.04,7.9],.006,timber);
  addLantern(group,-1.27,1.85,7.9);
  // Paper lamps under the gate, just inside the eaves.
  for (const x of [-1.15,1.15]) {
    rod(group,[x,3.12,10.16],[x,2.55,10.16],.012,timber);
    addLantern(group,x,2.36,10.16);
  }
  k.batch(group);
  const gateLight = new T.PointLight('#ffac52',0,6,2);
  gateLight.position.set(.1,2.1,10.48);
  group.add(gateLight);
  const light=new T.PointLight('#efc58a',0,8,2);light.position.set(-7.4,2.5,6);group.add(light);
  const entranceLight=new T.PointLight('#edc28a',0,5.5,2);entranceLight.position.set(-1.27,1.85,7.9);group.add(entranceLight);
  return {group,setLight(mix:number){paper.emissiveIntensity=.15+mix*1.6;light.intensity=mix*6.3;entranceLight.intensity=mix*3.2;gateLight.intensity=mix*7;}};
}
