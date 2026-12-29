import { curlEaves } from './Eaves';
import * as T from 'three';
import { Kit } from './kit';
import { ROOMS } from './layout';
import { GardenWalks } from './GardenWalks';
import { pondOutline } from './gardenPlan';

/** Three separate houses open onto a shared court; only their inward enclosure retracts. */
export function Architecture(k: Kit) {
  const group = new T.Group(); group.name = 'CourtyardArchitecture';
  const facade = new T.Group(); facade.name = 'CourtyardEnclosures';
  const roof = new T.Group(); roof.name = 'IndependentRoofs';
  const m = k.palette;
  const tile = k.material('#334864', .95);
  const roofClay=k.ownMaterial(new T.MeshStandardMaterial({color:'#ffffff',roughness:.9,vertexColors:true,fog:false}));
  const clayGrain=m.stone.bumpMap?.clone();
  if(clayGrain) {clayGrain.wrapS=clayGrain.wrapT=T.RepeatWrapping;clayGrain.needsUpdate=true;k.textures.add(clayGrain);roofClay.bumpMap=clayGrain;roofClay.bumpScale=.0018;}
  const roofBed=k.material('#3e5062',.98), roofRidge=k.material('#213349',.96);
  const gravel = k.material('#b8b299', .98); gravel.bumpMap = m.stone.bumpMap; gravel.bumpScale = .006;
  const paving = k.material('#c4c1af', .96); paving.bumpMap = m.stone.bumpMap; paving.bumpScale = .008;
  const floor = k.ownMaterial(m.oak.clone()); floor.color.set('#a9a08b'); floor.roughness = .88; floor.roughnessMap=null; floor.bumpScale = .0015;
  const alternate = k.ownMaterial(floor.clone()); alternate.color.set('#b1a690');
  const silk = k.material('#e7dfc7', .9, 0, '#e4c99c', .32); silk.map = m.linen.map;


  // A continuous low plinth supports the paths and all four buildings.
  const outline = new T.Shape();
  outline.moveTo(-10.9,-11.4); outline.lineTo(10.9,-11.4); outline.quadraticCurveTo(12,-11.4,12,-10.3);
  outline.lineTo(12,10.9); outline.quadraticCurveTo(12,12,10.9,12); outline.lineTo(-10.9,12);
  outline.quadraticCurveTo(-12,12,-12,10.9); outline.lineTo(-12,-10.3); outline.quadraticCurveTo(-12,-11.4,-10.9,-11.4);
  outline.holes.push(new T.Path(pondOutline()));
  const foundation = k.geometry(new T.ExtrudeGeometry(outline,{depth:.44,bevelEnabled:false,curveSegments:12})); foundation.rotateX(-Math.PI/2);
  k.mesh(group,foundation,m.stone,[0,-.48,0]);
  const base = k.geometry(new T.ExtrudeGeometry(outline,{depth:.205,bevelEnabled:false,curveSegments:12})); base.rotateX(-Math.PI/2);
  k.mesh(group,base,m.edge,[0,-.685,0]);
  const ground = new T.Shape(); ground.moveTo(-11.85,-11.25);ground.lineTo(11.85,-11.25);ground.lineTo(11.85,11.85);ground.lineTo(-11.85,11.85);ground.closePath();
  ground.holes.push(new T.Path(pondOutline()));
  const surface = k.geometry(new T.ExtrudeGeometry(ground,{depth:.055,bevelEnabled:false})); surface.rotateX(-Math.PI/2);
  k.mesh(group,surface,gravel,[0,-.0395,0]);

  group.add(GardenWalks(k));

  function timberFloor(bounds: readonly [number,number,number,number]) {
    const [x0,x1,z0,z1] = bounds, width=x1-x0, depth=z1-z0, center=(x0+x1)/2;
    k.block(group,[center,.035,(z0+z1)/2],[width,.1,depth],m.wood);
    const rows = Math.ceil((depth-.16)/.38), step=(depth-.16)/rows;
    for (let row=0;row<rows;row++) {
      const cut=center+(row%2?-.65:.95), z=z0+.08+(row+.5)*step;
      for (const [part,[a,b]] of [[x0+.07,cut],[cut,x1-.07]].entries()) k.timberBoard(group,[(a+b)/2,.095,z],[b-a-.008,.05,step-.009],row%4?floor:alternate,row*2+part+Math.round(x0*7));
    }
  }
  Object.values(ROOMS).forEach(timberFloor);
  const rug = k.ownMaterial(m.linen.clone()); rug.color.set('#858f81'); rug.bumpScale=.002;
  k.block(group,[-.8,.132,-5.55],[4.9,.012,3.6],rug);
  for (const x of [-3.16,1.56]) k.block(group,[x,.142,-5.55],[.035,.003,3.3],m.paper);
  for (const z of [-7.17,-3.93]) k.block(group,[-.8,.142,z],[4.72,.003,.035],m.paper);

  // Wall-local coordinates keep the inward doors truly open, without invisible panels.
  function panel(parent: T.Group, a: number, b: number, height=3.4) {
    if (b-a<.01) return;
    k.block(parent,[(a+b)/2,height/2,0],[b-a,height,.18],m.plaster);
    k.block(parent,[(a+b)/2,.18,.105],[b-a,.12,.045],m.oak);
  }
  function windowWall(x: number, z: number, angle: number, a: number, b: number, center: number, width: number) {
    const wall = new T.Group(); wall.position.set(x,0,z); wall.rotation.y=angle; group.add(wall);
    const left=center-width/2, right=center+width/2, sill=1.05, head=2.66;
    panel(wall,a,left); panel(wall,right,b);
    k.block(wall,[center,sill/2,0],[width,sill,.18],m.plaster);
    k.block(wall,[center,(3.4+head)/2,0],[width,3.4-head,.18],m.plaster);
    for (const y of [sill,head]) k.block(wall,[center,y,.1],[width+.1,.06,.075],m.wood);
    for (const xx of [left,right]) k.block(wall,[xx,(sill+head)/2,.1],[.055,head-sill,.075],m.wood);
    for (let xx=left+.24;xx<right-.1;xx+=.24) k.block(wall,[xx,(sill+head)/2,.105],[.023,head-sill,.045],m.wood);
    k.block(wall,[center,2.25,.105],[width,.024,.045],m.wood);
    k.mesh(wall,k.box,m.glass,[center,(sill+head)/2,0],[width,head-sill,.025]);
    k.block(wall,[(a+b)/2,3.46,0],[b-a+.12,.14,.2],m.wood);
  }
  function plaque(parent: T.Group, title: string, y: number, width=1.02, face=1) {
    k.block(parent,[0,y,face*.13],[width,.32,.065],m.wood);
    const lettering=k.material('#ffffff',.97); lettering.map=k.texture((ctx,s)=>{
      ctx.fillStyle='#dfd9c5';ctx.fillRect(0,0,s,s);ctx.strokeStyle='#a9a38e';ctx.lineWidth=3;ctx.strokeRect(12,12,s-24,s-24);
      const aspect=(width-.08)/.25;ctx.scale(1,aspect);ctx.fillStyle='#3c483c';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.font=`${s*.17}px "Kaiti SC","KaiTi",serif`;ctx.fillText(title,s/2,s*.51/aspect);
    },256);
    const faceMesh=k.mesh(parent,k.geometry(new T.PlaneGeometry(width-.08,.25)),lettering,[0,y,face*.168]);
    if (face<0) faceMesh.rotation.y=Math.PI;
  }
  function doorway(x: number,z: number,angle: number,a: number,b: number,half: number,title: string) {
    const frame=new T.Group();frame.position.set(x,0,z);frame.rotation.y=angle;group.add(frame);
    const infill=new T.Group();infill.position.copy(frame.position);infill.rotation.copy(frame.rotation);facade.add(infill);
    for (const [lo,hi] of [[a,-half],[half,b]]) {
      if (hi-lo<.2) continue;
      // Glazed timber bays admit daylight, with solid plaster at the foot and eave.
      k.block(infill,[(lo+hi)/2,.45,0],[hi-lo,.9,.18],m.plaster);
      k.block(infill,[(lo+hi)/2,3.12,0],[hi-lo,.56,.18],m.plaster);
      k.mesh(infill,k.box,m.glass,[(lo+hi)/2,1.86,0],[hi-lo,1.92,.025]);
      const bays=Math.ceil((hi-lo)/.72);
      for (let i=0;i<=bays;i++) k.block(infill,[lo+(hi-lo)*i/bays,1.86,.04],[.04,1.92,.07],m.wood);
      for (const y of [.92,2.52,2.82]) k.block(infill,[(lo+hi)/2,y,.04],[hi-lo,.035,.07],m.wood);
    }
    for (const xx of [a,b,-half-.06,half+.06]) k.block(frame,[xx,1.74,0],[.12,3.48,.2],m.wood);
    k.block(frame,[(a+b)/2,3.46,0],[b-a+.16,.14,.22],m.wood);
    k.block(frame,[0,2.88,0],[half*2+.22,.14,.22],m.wood);
    k.block(infill,[0,3.18,0],[half*2,.44,.18],m.plaster);
    plaque(frame,title,3.15);
    k.block(group,[x,.1,z],[angle===0?half*2: .38,.035,angle===0?.38:half*2],paving);
  }

  // North: the working study, with the scholar's hanging on the quiet back wall.
  const [wx0,wx1,wz0,wz1]=ROOMS.work;
  k.block(group,[0,1.7,wz0+.07],[wx1-wx0,3.4,.18],m.plaster);
  k.block(group,[0,.18,wz0+.18],[wx1-wx0,.12,.06],m.oak);
  k.block(group,[0,3.46,wz0+.07],[wx1-wx0+.2,.14,.22],m.wood);
  for (const x of [wx0,wx1]) windowWall(x,(wz0+wz1)/2,Math.PI/2,-(wz1-wz0)/2,(wz1-wz0)/2,-.2,2.35);
  doorway(0,wz1,0,wx0,wx1,1.2,'书斋');

  // West: a separate reading and podcast room, with a genuine circular aperture.
  const [lx0,lx1,lz0,lz1]=ROOMS.library;
  const moonWall=new T.Shape();moonWall.moveTo(lx0,0);moonWall.lineTo(lx1,0);moonWall.lineTo(lx1,3.4);moonWall.lineTo(lx0,3.4);moonWall.closePath();
  const moonOpening=new T.Path();moonOpening.absarc(-7.95,2,1.02,0,Math.PI*2,true);moonWall.holes.push(moonOpening);
  k.mesh(group,k.geometry(new T.ExtrudeGeometry(moonWall,{depth:.18,bevelEnabled:false,curveSegments:48})),m.plaster,[0,0,lz0-.02]);
  k.mesh(group,k.geometry(new T.TorusGeometry(1.045,.045,8,64)),m.wood,[-7.95,2,lz0+.195]);
  for (let x=-8.65;x<-7.2;x+=.35) {
    const h=Math.sqrt(1.02**2-(x+7.95)**2)*2;
    k.block(group,[x,2,lz0+.19],[.022,h,.045],m.wood);
  }
  k.mesh(group,k.geometry(new T.CircleGeometry(1.02,48)),m.glass,[-7.95,2,lz0+.12]);
  k.block(group,[(lx0+lx1)/2,3.46,lz0+.07],[lx1-lx0+.14,.14,.2],m.wood);
  windowWall(lx0,(lz0+lz1)/2,Math.PI/2,-(lz1-lz0)/2,(lz1-lz0)/2,.55,2.1);
  function latticeFront(front:T.Group) {
    // Recessed paired windows physically open the front wall to each room.
    panel(front,-2.8,-1.64); panel(front,1.64,2.8);
    k.block(front,[0,.51,0],[3.28,1.02,.18],m.plaster);
    k.block(front,[0,3.04,0],[3.28,.72,.18],m.plaster);
    k.mesh(front,k.box,m.glass,[0,1.85,0],[3.28,1.66,.025]);
    for (const y of [1.02,2.68]) k.block(front,[0,y,.045],[3.61,.12,.32],m.wood);
    for (const x of [-1.64,0,1.64]) k.block(front,[x,1.85,.05],[.105,1.66,.14],m.wood);
    for (let i=-7;i<=7;i++) if(i) k.mesh(front,k.box,m.oak,[i*.205,1.85,.085],[.036,1.66,.076]);
    for(const y of [1.29,2.35]) k.mesh(front,k.box,m.wood,[0,y,.095],[3.28,.055,.08]);
    for(const sign of [-1,1]) {
      const x=sign*2.51;
      k.block(front,[x,1.7,.1],[.16,3.4,.17],m.wood);
      k.block(front,[x,.22,.12],[.29,.44,.28],m.stone);
      for(let j=0;j<3;j++) k.block(front,[x,3.06+j*.14,.11+j*.05],[.32+.18*j,.14,.25+.1*j],m.wood);
    }
    k.block(front,[0,.24,.11],[5.6,.33,.095],m.stone);
  }
  const libraryFront=new T.Group();libraryFront.position.set((lx0+lx1)/2,0,lz1);facade.add(libraryFront);latticeFront(libraryFront);
  k.block(group,[(lx0+lx1)/2,3.46,lz1],[lx1-lx0+.14,.14,.2],m.wood);
  doorway(lx1,.8,Math.PI/2,.8-lz1,.8-lz0,1,'书房');

  // East: the workbench and experiments occupy their own room across the garden.
  const [px0,px1,pz0,pz1]=ROOMS.products;
  const productBack=new T.Group();productBack.position.set((px0+px1)/2,0,pz0+.07);group.add(productBack);panel(productBack,-(px1-px0)/2,(px1-px0)/2);
  k.block(group,[(px0+px1)/2,3.46,pz0+.07],[px1-px0+.16,.14,.2],m.wood);
  windowWall(px1,(pz0+pz1)/2,Math.PI/2,-(pz1-pz0)/2,(pz1-pz0)/2,-.3,2.5);
  const productFront=new T.Group();productFront.position.set((px0+px1)/2,0,pz1);facade.add(productFront);latticeFront(productFront);
  k.block(group,[(px0+px1)/2,3.46,pz1],[px1-px0+.14,.14,.2],m.wood);
  doorway(px0,.8,-Math.PI/2,pz0-.8,pz1-.8,1,'作品');

  const profiles=new WeakMap<T.Object3D,(geometry:T.BufferGeometry)=>void>();
  function pitchedRoof(parent: T.Group,cx: number,cz: number,width: number,depth: number,eave: number,rise: number) {
    const start=parent.children.length;
    const half=depth/2, sag=Math.min(.13,rise*.15), lip=Math.min(.026,rise*.065);
    const height=(d:number)=>{const t=d/half;return eave+rise*(1-t)-sag*4*t*(1-t)+lip*t**12;};
    const slope=(d:number)=>{const t=d/half;return (-rise-sag*4*(1-2*t)+lip*12*t**11)/half;};
    const fullHouse=depth>3, shell=fullHouse ? .145 : .105, fasciaHeight=fullHouse ? .115 : .09, segments=8;
    const bedDepth=(d:number)=>shell*(1-.52*T.MathUtils.smoothstep(d,half-.38,half));
    // The clay bed thins at its exposed edge; rafters and recessed timber support it below.
    const section=new T.Shape();section.moveTo(-half,height(half));
    for(let i=segments-1;i>=0;i--)section.lineTo(-half*i/segments,height(half*i/segments));
    for(let i=1;i<=segments;i++)section.lineTo(half*i/segments,height(half*i/segments));
    for(let i=segments;i>=0;i--)section.lineTo(half*i/segments,height(half*i/segments)-bedDepth(half*i/segments));
    for(let i=1;i<=segments;i++)section.lineTo(-half*i/segments,height(half*i/segments)-bedDepth(half*i/segments));
    section.closePath();
    const bed=k.geometry(new T.ExtrudeGeometry(section,{depth:width,steps:32,bevelEnabled:false,curveSegments:1}));bed.rotateY(Math.PI/2);
    k.mesh(parent,bed,roofBed,[cx-width/2,0,cz]);

    type V=[number,number,number];
    const positions:number[]=[],normals:number[]=[],colors:number[]=[],uvs:number[]=[];
    const hues=['#2e4358','#334864','#364b60','#40596e','#374d68','#3c526c'].map(hex=>new T.Color(hex));
    const roofSeed=Math.round(cx+cz+100);
    function triangle(p:V[],n:V[],color:T.Color) {
      const ab=new T.Vector3(...p[1]).sub(new T.Vector3(...p[0])),ac=new T.Vector3(...p[2]).sub(new T.Vector3(...p[0]));
      const wanted=new T.Vector3(...n[0]).add(new T.Vector3(...n[1])).add(new T.Vector3(...n[2]));
      const order=ab.cross(ac).dot(wanted)<0?[0,2,1]:[0,1,2];
      for(const i of order){positions.push(...p[i]);normals.push(...n[i]);colors.push(color.r,color.g,color.b);uvs.push(p[i][0]*3,p[i][2]*3);}
    }
    function quad(p:V[],n:V[],color:T.Color) {triangle([p[0],p[1],p[2]],[n[0],n[1],n[2]],color);triangle([p[0],p[2],p[3]],[n[0],n[2],n[3]],color);}
    function normal(x:number,y:number,z:number):V {return new T.Vector3(x,y,z).normalize().toArray() as V;}
    const lanes=Math.ceil(width/.28), pitch=width/lanes, course=.48;
    for(const side of [-1,1]) {
      // Separate shallow pan tiles overlap down the slope. Alternate lanes break the seams.
      for(let lane=0;lane<lanes;lane++) {
        const center=cx-width/2+(lane+.5)*pitch, radius=pitch/2;
        let start=0, row=0;
        while(start<half-.001) {
          const end=Math.min(half,start+(row===0&&lane%2?course*.5:course)*(1+.045*Math.sin(lane*.73+roofSeed)));
          // Broad, quiet clay variation keeps individual courses subordinate to the roof form.
          const wash=.97+.035*Math.sin(lane*.36+roofSeed)+.025*Math.cos(start*.67+lane*.09);
          const hue=hues[(Math.floor(lane/6)+roofSeed)%hues.length].clone().multiplyScalar(wash);
          const spans=[-radius,0,radius];
          for(let j=0;j<2;j++) {
            const a=spans[j],b=spans[j+1],bowl=(u:number)=>.018*(u/radius)**2;
            const pa:V=[center+a,height(start)+bowl(a)+.012,cz+side*start],pb:V=[center+b,height(start)+bowl(b)+.012,cz+side*start];
            const pc:V=[center+b,height(end)+bowl(b)+.034,cz+side*end],pd:V=[center+a,height(end)+bowl(a)+.034,cz+side*end];
            const surface=(u:number,d:number)=>normal(-.036*u/(radius*radius),1,-side*slope(d));
            quad([pa,pb,pc,pd],[surface(a,start),surface(b,start),surface(b,end),surface(a,end)],hue);
            const front:V=[0,0,side];
            quad([pd,pc,[pc[0],pc[1]-(end===half ? .054 : .039),pc[2]],[pd[0],pd[1]-(end===half ? .054 : .039),pd[2]]],[front,front,front,front],hue.clone().multiplyScalar(.82));
          }
          start=end;row++;
        }
      }
      // Individual shallow drip noses finish the pans, leaving scalloped gaps at each cover tile.
      for(let lane=0;lane<lanes;lane++) {
        const x=cx-width/2+(lane+.5)*pitch,w=pitch*.37,y=height(half),z=cz+side*(half+.002);
        const face:V=[0,0,side],clay=hues[(Math.floor(lane/6)+roofSeed)%hues.length];
        const front:V[]=[[x-w,y+.029,z],[x+w,y+.029,z],[x+w*.8,y-.027,z],[x-w*.8,y-.027,z]];
        const rear=front.map(p=>[p[0],p[1]+.003,p[2]-side*.033] as V);
        quad(front,[face,face,face,face],clay.clone().multiplyScalar(.94));
        for(const edge of [0,1,2,3]) {
          const next=(edge+1)%4,n=normal(edge===1?1:edge===3?-1:0,edge===0?1:edge===2?-1:0,0);
          quad([front[edge],rear[edge],rear[next],front[next]],[n,n,n,n],clay.clone().multiplyScalar(edge===2 ? .63 : .83));
        }
      }
      // A continuous barrel terminates in a thick lip, a short inner bore and a shaded recess.
      const arc=[0,Math.PI/4,Math.PI/2,Math.PI*3/4,Math.PI],coverSteps=6;
      for(let lane=0;lane<=lanes;lane++) {
        const x=cx-width/2+lane*pitch,coverRadius=lane===0||lane===lanes ? .042 : .065;
        const hue=hues[(Math.floor(lane/6)+roofSeed)%hues.length];
        for(let step=0;step<coverSteps;step++) {
          const a=half*step/coverSteps,b=half*(step+1)/coverSteps;
          for(let part=0;part<arc.length-1;part++) {
            const aa=arc[part],bb=arc[part+1];
            const point=(d:number,angle:number):V=>[x+Math.cos(angle)*coverRadius,height(d)+.032+Math.sin(angle)*coverRadius,cz+side*d];
            const surface=(d:number,angle:number)=>normal(Math.cos(angle),Math.sin(angle),-side*slope(d)*Math.sin(angle));
            quad([point(a,aa),point(a,bb),point(b,bb),point(b,aa)],[surface(a,aa),surface(a,bb),surface(b,bb),surface(b,aa)],hue);
          }
        }
        const mouthY=height(half)+.032,inner=coverRadius-.014;
        const edge=(angle:number,r:number,depth=0):V=>[x+Math.cos(angle)*r,mouthY+Math.sin(angle)*r,cz+side*(half+.003-depth)];
        for(let part=0;part<arc.length-1;part++) {
          const face:V=[0,0,side],aa=arc[part],bb=arc[part+1];
          quad([edge(aa,coverRadius),edge(bb,coverRadius),edge(bb,inner),edge(aa,inner)],[face,face,face,face],hue.clone().multiplyScalar(1.06));
          const na=normal(-Math.cos(aa),-Math.sin(aa),0),nb=normal(-Math.cos(bb),-Math.sin(bb),0);
          quad([edge(aa,inner),edge(bb,inner),edge(bb,inner,.12),edge(aa,inner,.12)],[na,nb,nb,na],hue.clone().multiplyScalar(.62));
          triangle([[x,mouthY,cz+side*(half-.117)],edge(aa,inner,.12),edge(bb,inner,.12)],[face,face,face],hue.clone().multiplyScalar(.38));
        }
      }
      // Recess the continuous fascia so separate rafter heads read below the clay noses.
      const count=Math.ceil(width/.45),run=Math.min(.6,half*.65),tip=half-.04;
      const rootY=height(half-run)-bedDepth(half-run)-.052,tipY=height(tip)-bedDepth(tip)-.052;
      const angle=Math.atan2(rootY-tipY,run-.04);
      for(let i=0;i<count;i++) {
        const x=cx-width/2+(i+.5)*width/count;
        const end=k.mesh(parent,k.box,m.wood,[x,(rootY+tipY)/2,cz+side*(half-(run+.04)/2)],[.084,.104,Math.hypot(run-.04,rootY-tipY)]);
        end.rotation.x=side*angle;
      }
      k.mesh(parent,k.geometry(new T.BoxGeometry(1,1,1,32)),m.wood,[cx,height(half-.21)-shell-fasciaHeight/2,cz+side*(half-.21)],[width-.18,fasciaHeight,.085]);
      // The return boards close the gable edge and meet the horizontal eave fascia.
      for(const end of [-1,1]) for(let step=0;step<segments;step++) {
        const a=Math.max(.025,half*step/segments),b=Math.min(half-.025,half*(step+1)/segments);
        const drop=height(a)-height(b),length=Math.hypot(b-a,drop);
        const verge=k.mesh(parent,k.box,m.wood,[cx+end*(width/2-.16),(height(a)+height(b)-bedDepth(a)-bedDepth(b))/2-.047,cz+side*(a+b)/2],[.104,.094,length]);
        verge.rotation.x=side*Math.atan2(drop,b-a);
      }
    }
    // Short shaped corner cheeks join the recessed fascia to the rising verge boards.
    const cheek=new T.Shape(),edgeY=height(half)-bedDepth(half);
    cheek.moveTo(-.31,edgeY-.18);cheek.lineTo(-.31,edgeY-.045);cheek.lineTo(-.04,edgeY);
    cheek.lineTo(-.04,edgeY-.085);cheek.lineTo(-.15,edgeY-.11);cheek.closePath();
    const cheekGeometry=k.geometry(new T.ExtrudeGeometry(cheek,{depth:.105,bevelEnabled:false,curveSegments:1}));
    for(const end of [-1,1]) for(const side of [-1,1]) {
      const corner=k.mesh(parent,cheekGeometry,m.wood,[cx+end*(width/2-.16)+side*.0525,0,cz+side*half]);
      corner.rotation.y=-side*Math.PI/2;
    }
    const tiles=k.geometry(new T.BufferGeometry());tiles.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    tiles.setAttribute('normal',new T.Float32BufferAttribute(normals,3));tiles.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));tiles.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    k.mesh(parent,tiles,roofClay,[0,0,0]);
    const ridgeCap=k.geometry(new T.CylinderGeometry(.09,.09,width+.1,8,32,false,0,Math.PI));ridgeCap.rotateZ(Math.PI/2);
    k.mesh(parent,ridgeCap,roofRidge,[cx,height(0)+.02,cz]);
    // A low ridge seat and plain closed ends give the cap a base without ornamental horns.
    k.mesh(parent,k.geometry(new T.BoxGeometry(1,1,1,32)),roofBed,[cx,height(0)-.024,cz],[width+.11,.118,.2]);
    for(const end of [-1,1]) k.mesh(parent,k.box,roofRidge,[cx+end*(width/2+.015),height(0)-.008,cz],[.06,.135,.2]);
    if(fullHouse) {
      // Wall tops close beneath the curved gable, set back from the verge and outer tiles.
      const wallHalf=half-.4, gable=new T.Shape(),base=eave-.2;
      gable.moveTo(-wallHalf,base);gable.lineTo(wallHalf,base);
      for(let i=segments;i>=-segments;i--) {
        const d=wallHalf*i/segments;gable.lineTo(d,height(Math.abs(d))-shell-.065);
      }
      gable.closePath();
      const closure=k.geometry(new T.ExtrudeGeometry(gable,{depth:.12,bevelEnabled:false,curveSegments:1}));closure.rotateY(Math.PI/2);
      for(const end of [-1,1]) {
        const wallX=cx+end*(width/2-.425);
        k.mesh(parent,closure,m.plaster,[wallX-.06,0,cz]);
        // A tie and two small bearing plates register with the existing corner posts.
        k.mesh(parent,k.box,m.wood,[wallX,eave-.12,cz],[.18,.14,depth-.75]);
        for(const side of [-1,1]) {
          const wallZ=cz+side*wallHalf;
          k.mesh(parent,k.box,m.wood,[wallX,eave-.19,wallZ],[.2,.09,.2]);
          k.mesh(parent,k.box,m.wood,[wallX,eave-.105,wallZ],[.32,.08,.28]);
        }
      }
    }
    const profile=curlEaves(cx,cz,width,depth);
    for(const part of parent.children.slice(start)) profiles.set(part,profile);
    // The pale soffit and beams enclose each interior at a human scale.
    if (fullHouse) {
      k.block(parent,[cx,eave-.14,cz],[width-.65,.055,depth-.65],m.plaster);
      for (let x=cx-width/2+.65;x<cx+width/2-.4;x+=1.15) k.block(parent,[x,eave-.21,cz],[.045,.08,depth-.72],m.wood);
    }
  }
  for (const bounds of Object.values(ROOMS)) {
    const [x0,x1,z0,z1]=bounds;
    pitchedRoof(roof,(x0+x1)/2,(z0+z1)/2,x1-x0+.85,z1-z0+.8,3.58,x0===wx0?1.6:1.22);
  }
  // Covered side galleries follow the inward walls; posts stay beside those walls.
  for (const side of [-1,1]) {
    const x=side*4.75;
    const canopy=k.block(roof,[x,3.08,-1.1],[1.6,.07,8.35],tile);canopy.rotation.z=side*.12;
    k.block(group,[side*5.2,2.9,-1.1],[.08,.12,7.9],m.wood);
    for (const z of [-4.65,-1.4,2.55]) {
      k.block(group,[side*5.2,1.5,z],[.1,3,.1],m.wood);
      k.block(group,[side*5.2,.15,z],[.17,.16,.17],m.stone);
    }
  }

  // One modest gate gives arrival a threshold, before the choice of three doors.
  for (const side of [-1,1]) {
    k.block(group,[side*3.4,.55,9.9],[4,1.1,.18],m.plaster);
    k.block(group,[side*3.4,1.14,9.9],[4.14,.08,.3],tile);
    k.block(group,[side*1.48,1.55,9.9],[.16,3.1,.2],m.wood);
  }
  k.block(group,[0,3.06,9.9],[3.2,.15,.24],m.wood);
  pitchedRoof(group,0,9.9,4.12,1.57,3.17,.53);
  const gateLabel=new T.Group();gateLabel.position.set(0,0,9.9);group.add(gateLabel);plaque(gateLabel,'云间',2.83,1.06);

  // Ribbed silk lanterns hang clear of the entry and the gallery walking lines.
  const red=k.material('#f25422',.75,0,'#ff5314',.44);
  const ribs=k.geometry(new T.LatheGeometry(Array.from({length:33},(_,i)=>{
    const a=(i/32-.5)*2.24;
    return new T.Vector2(.262*Math.cos(a)+(i%2?.009:0),Math.sin(a)*.395);
  }),20));
  for(const [x,z,y] of [[-1.49,10.36,2.52],[1.49,10.36,2.52],[-5.18,2.72,2.42],[5.18,2.72,2.42],[-2.2,-2.53,2.72],[2.2,-2.53,2.72]]) {
    const fixture=z>9?group:roof;
    const top=z>9?3.17:z>0?3.05:3.4;
    k.mesh(fixture,ribs,red,[x,y,z]);
    k.rod(fixture,[x,top,z],[x,y+.35,z],.016,m.dark);
    for(const side of [-1,1]) {
      k.mesh(fixture,k.cylinder,m.dark,[x,y+.36*side,z],[.138,.058,.138]);
      k.mesh(fixture,k.cylinder,m.brass,[x,y+.34*side,z],[.14,.018,.14]);
    }
    k.mesh(fixture,k.cylinder,m.brass,[x,y-.43,z],[.039,.08,.039]);
    k.mesh(fixture,k.cylinder,red,[x,y-.58,z],[.032,.24,.032]);
  }
  const lantern = k.geometry(new T.LatheGeometry([[.12,-.22],[.2,-.16],[.225,0],[.2,.16],[.12,.22]].map(([r,y])=>new T.Vector2(r,y)),24));
  for (const [x,y,z] of [[0,2.8,-5.5],[-8.5,2.8,-.5],[8.3,2.8,-.5]]) {
    k.rod(roof,[x,3.34,z],[x,y+.22,z],.009,m.dark);
    k.mesh(roof,lantern,silk,[x,y,z]);
    for (const yy of [y-.22,y+.22]) k.mesh(roof,k.cylinder,m.wood,[x,yy,z],[.125,.025,.125]);
    k.mesh(roof,k.cylinder,silk,[x,y-.238,z],[.108,.008,.108]);
    for (let i=0;i<8;i++) {
      const a=i*Math.PI/4, points=[-.2,-.1,0,.1,.2].map(dy=>new T.Vector3(x+Math.cos(a)*(.225-Math.abs(dy)*.4),y+dy,z+Math.sin(a)*(.225-Math.abs(dy)*.4)));
      k.mesh(roof,k.geometry(new T.TubeGeometry(new T.CatmullRomCurve3(points),8,.005,3,false)),m.wood,[0,0,0]);
    }
  }
  k.batch(group,profiles);k.batch(facade);k.batch(roof,profiles);group.add(facade,roof);
  return { group,roof,facade,setLight(mix: number) { silk.emissiveIntensity=.22+mix*.9; red.emissiveIntensity=.24+mix*1.35; } };
}
