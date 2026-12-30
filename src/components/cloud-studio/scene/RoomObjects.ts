import * as T from 'three';
import { Kit, random } from './kit';
import { makeFrame } from './DeskPavilion';
import { TeaService } from './TeaService';
import type { Point } from '../config';

// Local to the desk. Positive Z points towards the visitor, y=0 is the writing surface.
function group(parent: T.Group, at: Point, yaw = 0) {
  const part = new T.Group();
  part.position.set(...at);
  part.rotation.y = yaw;
  parent.add(part);
  return part;
}

function computer(k: Kit, room: T.Group) {
  const { dark, brass } = k.palette;
  const body = group(room, [-.82,.012,-.035], .22);
  body.userData.station='agents';
  body.scale.setScalar(.94);
  const silver = k.material('#9c9e98', .39, .32);
  k.contact(body, [0,-.011,0], 1.18,.81,.71);
  k.block(body, [0,.004,0],[.81,.032,.52], silver);
  k.block(body, [0,.02,.132],[.27,.002,.15],k.material('#828a88',.45,.3));
  for (let j=0;j<5;j++) {
    for (let i=0;i<14;i++) {
      if (j===4 && i>=4 && i<=9 && i!==4) continue;
      const space = j===4 && i===4;
      k.block(body,[space ? 0 : (i-6.5)*.05,.024,-.19+j*.049],[space ? .294 : .045,.008,.042],dark);
    }
  }
  const lid = group(body,[0,.028,-.239]);
  lid.rotation.x = -.235;
  k.block(lid,[0,.25,0],[.81,.51,.023],dark);
  const screen = k.texture((c,s) => {
    const indigo = c.createRadialGradient(s*.5,s*.48,1,s*.5,s*.48,s*.75);
    indigo.addColorStop(0,'#273f60'); indigo.addColorStop(1,'#070f22');
    c.fillStyle = indigo; c.fillRect(0,0,s,s);
    const rand = random(19);
    c.fillStyle = '#e3ebff';
    for(let i=0;i<115;i++) c.fillRect(rand()*s,rand()*s,rand()*1.8,rand()*3);
    c.translate(s/2,s/2); c.scale(1,1.64); c.rotate(-.35);
    for(let i=0;i<4;i++) {
      const r=49+i*46, theta=i*4.4;
      c.strokeStyle = '#9cb5cbad'; c.lineWidth = .9;
      c.beginPath(); c.ellipse(0,0,r,r*.42,0,0,Math.PI*2); c.stroke();
      c.fillStyle = '#ffce90'; c.beginPath(); c.arc(Math.cos(theta)*r,Math.sin(theta)*.42*r,4,0,Math.PI*2); c.fill();
    }
    c.fillStyle = '#fff6c5'; c.shadowBlur = 26; c.shadowColor = '#ffc568';
    c.beginPath(); c.arc(0,0,12,0,Math.PI*2); c.fill();
  },512);
  k.mesh(lid,k.geometry(new T.PlaneGeometry(.771,.463)), k.ownMaterial(new T.MeshBasicMaterial({map:screen})),[0,.25,.012]);
  const mic = group(room, [-1.418,0,-.04], .29);
  mic.userData.station='library';
  k.contact(mic,[0,.002,0],.44,.39,.61);
  k.mesh(mic,k.cylinder,brass,[0,.022,0],[.121,.042,.121]);
  k.mesh(mic,k.cylinder,dark,[0,.046,0],[.1,.01,.1]);
  k.rod(mic,[0,.04,0],[0,.248,0],.02,brass);
  const head = group(mic,[0,.351,0]);
  head.rotation.x=-.29;
  k.block(head,[0,0,0],[.176,.26,.137],silver);
  for (let i=-4;i<5;i++) {
    k.block(head,[0,i*.022,.068],[.147-Math.abs(i)**2*.002,.012,.011],dark);
  }
  k.block(head,[0,0,.072],[.018,.224,.015],brass);
  for(const sign of [-1,1]) {
    k.rod(mic,[0,.204,0],[sign*.114,.24,0],.012,brass);
    k.rod(mic,[sign*.114,.24,0],[sign*.114,.36,0],.012,brass);
    k.rod(mic,[sign*.088,.36,0],[sign*.134,.36,0],.024,brass);
  }
}

function journal(k: Kit, room: T.Group) {
  const {paper, clay, brass, green, dark} = k.palette;
  const book = group(room,[-.79,0,.594],-.18);
  book.userData.station='library';
  k.contact(book,[0,.001,0],1.1,.73,.7);
  k.block(book,[0,.01,0],[.716,.019,.436],clay);
  const ink = k.texture((c,s) => {
    c.fillStyle='#fff5de'; c.fillRect(0,0,s,s);
    c.translate(0,28); c.strokeStyle='#694432'; c.lineWidth=2;
    c.font='italic 32px Georgia'; c.fillStyle='#46311c'; c.fillText('Field notes',37,50);
    const rand=random(83);
    for(let r=0;r<3;r++){
      c.beginPath(); c.moveTo(25,238);
      for(let x=27;x<484;x+=3) c.lineTo(x,164+25*r+Math.sin(5*r+x*.019)*38+rand()*11+Math.sin(x*.085)*5);
      c.stroke();
    }
    for(let i=0;i<8;i++){
      c.beginPath(); c.moveTo(34,291+i*20);
      for(let x=36;x<(i===7 ? 271 : 460);x+=5) c.lineTo(x,292+i*20-rand()**3*15);
      c.stroke();
    }
  },512);
  const sheet = k.ownMaterial(new T.MeshStandardMaterial({map:ink}));
  for(const s of [-1,1]){
    const pages = group(book,[s*.17,.05,0]);
    pages.rotation.z=-s*.11;
    k.block(pages,[0,0,0],[.339,.034,.416],paper);
    k.mesh(pages,k.geometry(new T.PlaneGeometry(.33,.411)),sheet,[0,.018,0]).rotation.x=-Math.PI/2;
  }
  const pen = group(room, [-.279,.017,.51],.46);
  k.rod(pen,[0,0,-.178],[0,0,.16],.016,green);
  k.rod(pen,[0,0,.107],[0,0,.13],.017,brass);
  k.rod(pen,[0,0,-.19],[0,0,-.17],.016,dark);
  k.mesh(pen,k.geometry(new T.ConeGeometry(.016,.049,16)),brass,[0,0,.182]).rotation.x=Math.PI/2;

  // A single folded sheet echoes the glider that flies between chapters.
  const glider = group(room,[.26,.003,.57],-.63);
  glider.userData.station='towns';
  const shape = k.geometry(new T.BufferGeometry());
  const vertices: number[] = [];
  for(const sign of [-1,1]){
    const nose = [0,.005,-.24], spine=[0,0,.146], fold=[sign*.022,.109,.152], edge=[sign*.183,.088,.228];
    vertices.push(...nose,...spine,...fold,...nose,...fold,...edge);
  }
  shape.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  shape.computeVertexNormals();
  const ivory = k.material('#fff9e6');
  ivory.side=T.DoubleSide;
  k.mesh(glider,shape,ivory,[0,0,0]);
  k.contact(room,[.26,.003,.57],.4,.64,.44);
  return glider;
}

function lamps(k: Kit, room: T.Group) {
  const { brass, dark, glow } = k.palette;
  const lamp = group(room,[1.058,0,-.388],-.35);
  k.contact(lamp,[0,.001,0],.65,.56,.65);
  const turn = (profile:number[][]) => k.geometry(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),48));
  k.mesh(lamp,turn([[.19,0],[.193,.032],[.18,.052],[.12,.06],[.11,.085],[.057,.107],[.03,.15],[.02,.59],[.047,.62],[0,.642]]),brass,[0,0,0]);
  const emerald=k.material('#08764b',.21,.06,'#76a222',.16);
  emerald.map=k.texture((c,s)=>{
    const finish=c.createLinearGradient(0,0,s,0);
    for(const [p,color] of [[0,'#e6fbb8'],[.33,'#a7cf83'],[.46,'#f4ffd5'],[.54,'#829589'],[.85,'#abc491'],[1,'#edffc1']] as const) finish.addColorStop(p,color);
    c.fillStyle=finish; c.fillRect(0,0,s,s);
  });
  k.mesh(lamp,k.cylinder,glow,[0,.646,.153],[.056,.395,.056]).rotation.z=Math.PI/2;
  for(const s of [-1,1]){
    k.rod(lamp,[0,.61,0],[s*.275,.692,0],.012,brass);
    k.rod(lamp,[s*.275,.692,0],[s*.275,.72,.153],.012,brass);
    k.mesh(lamp,k.sphere,brass,[s*.27,.72,.15],[.028,.028,.028]);
    k.mesh(lamp,k.geometry(new T.CircleGeometry(.164,32,-.25,Math.PI+.5)),emerald,[s*.249,.683,.15]).rotation.y=s*Math.PI/2;
    k.rod(lamp,[-.25,.644,.15+s*.158],[.25,.644,.15+s*.158],.008,brass);
  }
  const shade = k.geometry(new T.CylinderGeometry(.164,.164,.5,36,1,true,-.25,Math.PI+.5));
  k.mesh(lamp,shade,emerald,[0,.683,.15]).rotation.z=Math.PI/2;
  k.mesh(lamp,shade,glow,[0,.683,.15],[.99,.99,.99]).rotation.z=Math.PI/2;
  glow.side=T.DoubleSide;
  k.rod(lamp,[.164,.695,.119],[.164,.404,.119],.002,brass);
  k.mesh(lamp,k.sphere,brass,[.164,.4,.119],[.011,.018,.011]);
  const pendant = group(room,[-.685,1.107,-.53]);
  k.rod(pendant,[0,.2,0],[0,1.42,0],.009,dark);
  k.mesh(pendant,turn([[.251,0],[.25,.021],[.216,.067],[.125,.134],[.052,.143],[.039,.218],[0,.218]]),brass,[0,0,0]);
  k.mesh(pendant,k.cylinder,glow,[0,.003,0],[.248,.007,.248]);
  k.mesh(pendant,k.sphere,glow,[0,.006,0],[.069,.077,.069]);
}

function shelving(k: Kit, room: T.Group, picture: (src:string)=>T.Texture) {
  const { wood, oak, brass, paper, green, clay, teal, dark, linen } = k.palette;
  const bindings=[green,clay,teal,linen,k.material('#c18744'),dark];
  const rand = random(102);
  // The window is open on the valley. The rail, posts and muntins are separate from the view.
  for(const s of [-1,1]){
    k.block(room,[s*1.986,.83,-1.024],[1.71,3.8,.1],wood);
    k.block(room,[s*2.77,.83,.71],[.1,3.8,3.6],wood);
    k.block(room,[s*1.085,.79,-.956],[.128,1.78,.156],wood);
    k.block(room,[s*1.005,.79,-.938],[.036,1.56,.08],oak);
    k.block(room,[s*.932,.79,-1.07],[.036,1.56,.036],wood);
    k.block(room,[s*1.03,.18,-1.46],[.058,.91,.066],wood);
  }
  k.block(room,[0,-.42,-1.02],[2.25,1.06,.13],wood);
  k.block(room,[0,2.23,-1.02],[2.33,1.39,.13],wood);
  k.block(room,[0,1.549,-.927],[5.6,.143,.178],oak);
  k.block(room,[0,1.38,-.93],[2.15,.031,.064],wood);
  k.block(room,[0,.105,-.924],[2.39,.113,.314],oak);
  for(const y of [.32,.55]) k.block(room,[0,y,-1.457],[3.45,.047,.06],wood);
  for(let i=-3;i<=3;i++) k.block(room,[i*.326,1.43,-.93],[.021,.092,.041],wood);

  for(let row=0;row<4;row++){
    const y=.047+row*.443;
    k.block(room,[-1.86,y,-.752],[1.415,.051,.44],oak);
    for(let i=0;i<17;i++){
      const x=-1.247-i*.073;
      const h=.204+rand()*.18;
      const binding=bindings[Math.floor(rand()*bindings.length)];
      const z=-.69+rand()*.033;
      k.block(room,[x,y+.027+h/2,z],[.066,h,.239],binding);
      for(const dy of [.066,.083,h-.029]) k.block(room,[x,y+.027+dy,z+.12],[.059,.005,.003],brass);
    }
  }
  k.block(room,[-1.18,.79,-.752],[.052,1.56,.44],wood);
  k.block(room,[1.73,.886,-.929],[1.047,1.186,.083],oak);
  k.block(room,[1.73,.886,-.882],[.953,1.095,.023],k.material('#956744'));
  for (const [i,src] of ['/images/work/05.jpg','/blog/superai-china/team.jpg'].entries()) {
    const print=group(room,[1.573+i*.29,1.138-i*.402,-.858+i*.02]);
    print.userData.station='community';
    print.rotation.z = i ? .115 : -.102;
    k.block(print,[0,-.018,0],[.508,.359,.012],paper);
    const mat=k.ownMaterial(new T.MeshBasicMaterial({map:picture(src),color:'#f5ddc1'}));
    k.mesh(print,k.geometry(new T.PlaneGeometry(.47,.282)),mat,[0,0,.008]);
    k.mesh(print,k.sphere,clay,[0,.148,.023],[.024,.024,.02]);
  }
}

export function furnish(k:Kit, picture:(src:string)=>T.Texture) {
  const furniture=new T.Group(), room=new T.Group();
  room.add(furniture);
  const m = k.palette;
  // Draw the pores lengthwise on the existing oak texture. The side rails
  // share its image with the grain rotated a quarter-turn.
  const canvas=m.oak.map?.image as HTMLCanvasElement;
  const ctx=canvas.getContext('2d')!;
  const rand=random(85);
  for (let i=0;i<8900;i++) {
    const x=rand()*canvas.width,y=rand()*canvas.height,width=rand()**3*193+6;
    ctx.fillStyle=i%3?'#5524071a':'#ffedc352';
    ctx.fillRect(x,y,width,rand()*.84+.13);
  }
  m.oak.color.set('#c08959'); m.wood.color.set('#765034'); m.woodVertical.color.copy(m.wood.color);
  m.brass.color.set('#d29c50'); m.brass.metalness=.39; m.brass.roughness=.3;
  m.ceramic.color.set('#77aa98');
  k.contact(furniture,[1.67,.002,-.035],.69,.68,.72);
  k.timberTop(furniture,[0,-.053,.212],[4.85,.106,2.09]);
  k.block(furniture,[0,-.193,1.15],[4.61,.179,.127],m.wood);
  k.block(furniture,[0,-.81,0],[5.57,.13,5.21],m.wood);
  computer(k,furniture);
  const glider=journal(k,furniture);
  lamps(k,furniture);
  shelving(k,furniture,picture);
  k.contact(furniture,[.05,.002,-.126],1.41,1.02,.76);
  k.contact(furniture,[.922,.002,.215],1.01,1.01,.56);
  // Keep interactive objects in separate batches for mesh-level picking.
  for (const object of [...furniture.children]) {
    if (object instanceof T.Group && object.userData.station) {
      room.add(object);
      k.batch(object);
    }
  }
  k.batch(furniture);
  const model = group(room,[.05,0,-.126],-.21);
  model.userData.station='products';
  model.scale.setScalar(.146);
  const {base,frame,roof}=makeFrame(k);
  model.add(base,frame,roof);
  const tea=TeaService(k);
  tea.group.userData.station='terrace';
  room.add(tea.group);
  tea.group.position.set(.922,.002,.215);
  tea.group.rotation.y=-.26;
  tea.group.scale.setScalar(.85);
  return {room,tea,glider,frame,roof};
}
