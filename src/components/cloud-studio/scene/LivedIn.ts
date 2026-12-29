import * as T from 'three';
import { Kit, random } from './kit';
import { PLACEMENT } from './layout';

/** Personal, everyday objects, kept separate from the room and its navigation. */
export function LivedIn(k: Kit) {
  const group=new T.Group();group.name='EverydayObjects';group.userData.decorative=true;
  const m=k.palette,rand=random(105);
  // A cloth draped over the visitor's chair, with a soft fold over its back.
  const cloth=k.geometry(new T.PlaneGeometry(.55,.85,18,24)),positions=cloth.attributes.position;
  for(let i=0;i<positions.count;i++){
    const u=positions.getX(i),v=(positions.getY(i)+.425)/.85;
    positions.setXYZ(i,u,1.39-Math.abs(v-.5)*1.3+Math.sin(u*27)*.012,1.91+Math.sin((v-.5)*Math.PI)*.11+Math.sin(u*21)*.012);
  }
  cloth.computeVertexNormals();const fabric=k.material('#a78b6a',.98);fabric.side=T.DoubleSide;fabric.bumpMap=m.linen.bumpMap;fabric.bumpScale=.012;
  k.mesh(group,cloth,fabric,[-1.65,0,0]);
  // A working laptop has keys, trackpad and a small cable, rather than a blank slab.
  for(let row=0;row<4;row++)for(let col=0;col<10;col++)k.block(group,[-2.1+col*.05,1.426,.34+row*.047],[.037,.005,.031],m.wood);
  k.block(group,[-1.85,1.426,.67],[.19,.004,.07],m.green);
  const cable=new T.CatmullRomCurve3([new T.Vector3(-2.18,1.42,.43),new T.Vector3(-2.35,1.42,.4),new T.Vector3(-2.48,1.42,.12),new T.Vector3(-2.53,.7,-.02)]);
  k.mesh(group,k.geometry(new T.TubeGeometry(cable,24,.008,5,false)),m.dark,[0,0,0]);
  // A notebook, pencil and paper slips sit in a loose, used arrangement.
  const notes=k.texture((ctx,s)=>{
    ctx.fillStyle='#eee7d3';ctx.fillRect(0,0,s,s);ctx.strokeStyle='#b1b4a4';ctx.lineWidth=1;
    for(let y=45;y<s-20;y+=16){ctx.beginPath();ctx.moveTo(20,y);ctx.lineTo(s-20,y);ctx.stroke();}
    ctx.strokeStyle='#566453';ctx.lineWidth=1.5;
    for(let y=60;y<s-30;y+=32){ctx.beginPath();for(let x=24;x<125+rand()*85;x+=4){const yy=y+Math.sin(x*.6)*2+rand()*2;if(x===24)ctx.moveTo(x,yy);else ctx.lineTo(x,yy);}ctx.stroke();}
    ctx.fillStyle='#a77757';ctx.fillRect(20,17,62,3);ctx.fillStyle='#526052';ctx.font='16px serif';ctx.fillText('AI + X',20,38);
  });
  const noteMaterial=k.material('#ffffff');noteMaterial.map=notes;
  const paper=k.mesh(group,k.geometry(new T.PlaneGeometry(.48,.37)),noteMaterial,[-.6,1.406,.29]);paper.rotation.set(-Math.PI/2,0,-.2);
  k.rod(group,[-.36,1.42,.13],[-.33,1.42,.53],.01,m.clay);
  // A small stack of books makes the lower shelf readable as storage.
  for(let i=0;i<4;i++){
    const stack=new T.Group();stack.position.set(3.9,.44+i*.085,-2.4);stack.rotation.y=.06+i*.04;group.add(stack);
    const cover=i%2?m.green:m.clay;
    k.block(stack,[0,0,0],[.52,.06,.36],m.paper);for(const y of [-.034,.034])k.block(stack,[0,y,0],[.55,.009,.39],cover);
    k.block(stack,[0,0,.19],[.55,.07,.015],cover);
  }
  // Headphones and a coiled lead make the recording table feel in use.
  const headband=k.mesh(group,k.geometry(new T.TorusGeometry(.19,.025,10,32,Math.PI)),m.dark,[-3.78,.925,1.18]);headband.rotation.x=-Math.PI/2;
  for(const x of [-3.97,-3.59])k.mesh(group,k.sphere,m.dark,[x,.94,1.18],[.055,.035,.085]);
  for(let i=0;i<4;i++) {const coil=k.mesh(group,k.geometry(new T.TorusGeometry(.07+i*.013,.005,5,32)),m.dark,[-3.5,.913,1.23]);coil.rotation.x=-Math.PI/2;}
  group.traverse(object=>{
    if(!(object instanceof T.Mesh))return;
    if(object.position.x>=-2.7 && object.position.x<=1.1){object.position.y=.14+(object.position.y-.14)*.68-.0204;object.scale.y*=.68;}
    else if(object.position.x>=-4.2 && object.position.x<=-3.3){object.position.y*=.72;object.scale.y*=.72;}
  });
  for (const object of group.children) {
    const [x,z] = object.position.x > 1.4 ? PLACEMENT.products : object.position.x < -3.3 ? PLACEMENT.library : PLACEMENT.work;
    object.position.x += x; object.position.z += z;
  }
  k.batch(group);return {group};
}
