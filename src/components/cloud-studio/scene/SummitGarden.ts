import * as T from 'three';
import { Kit, random } from './kit';
import { pondOutline } from './gardenPlan';
import { createGardenPine } from './GardenPine';
import { Planting, Shrubbery, type PlantPatch } from './Planting';

// The widest square that fits inside this contour contains all four corners of the plinth.
export function ridgeRadius(a: number) {
  const x = Math.cos(a), z = Math.sin(a);
  const ridge = 13.68 / Math.pow(x**10 + z**10, .1);
  return ridge + .46*Math.sin(5*a+.8) + .35*Math.sin(11*a) + .23*Math.cos(19*a);
}

export function summitGarden(k: Kit) {
  const group = new T.Group(), rand = random(431);
  group.name = 'SummitGarden';
  const plants: PlantPatch[] = [], shrubs: PlantPatch[] = [];
  const crag = k.geometry(new T.DodecahedronGeometry(1, 0));
  const stone = ['#5c696e','#77817c','#92998c','#424f59'].map(c => k.material(c,.94));
  const moss = ['#4c6f3a','#537838','#75883b'].map(c=>k.material(c));
  const blossom = ['#f3b533','#fff5c8','#de6837'].map(c=>k.material(c));
  const stem=k.geometry(new T.CylinderGeometry(.005,.016,1,4)), flower=k.geometry(new T.IcosahedronGeometry(1,0));
  const contour = new T.Shape();
  const count = 168, vertices: number[] = [], faces: number[] = [], colors: number[] = [];
  // Offset shelves follow the same boundary. The underside narrows into a hanging rock face.
  const shelves: [number,number,string][] = [
    [1,-.36,'#657249'], [1.01,-.95,'#8a9785'], [1,-2.14,'#74818a'],
    [.976,-3.28,'#556570'], [.85,-4.62,'#485969'], [.64,-5.1,'#394d60'], [.25,-6.6,'#334558'], [0,-7.3,'#283c51'],
  ];
  for (const [level, [scale,y,color]] of shelves.entries()) {
    for (let i=0; i<count; i++) {
      const a=i*Math.PI*2/count, x=Math.cos(a), z=Math.sin(a);
      const r=ridgeRadius(a)*scale*(level && scale ? .963+.075*rand() : 1);
      if (!level) {
        if (i===0) contour.moveTo(x*r,-z*r);
        else contour.lineTo(x*r,-z*r);
      } else {
        const p=level*count+i, q=level*count+(i+1)%count;
        faces.push(p-count,q-count,p, q-count,q,p);
      }
      vertices.push(x*r-(1-scale)*2, y+(scale && level ? ((rand()-.5)*.25+.18*Math.sin(9*a)) * level : 0), z*r);
      colors.push(...new T.Color(color).multiplyScalar(.78+rand()*.4).toArray());
    }
  }
  const cliff=k.geometry(new T.BufferGeometry());
  cliff.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  cliff.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  cliff.setIndex(faces); cliff.computeVertexNormals();
  k.mesh(group,cliff,k.ownMaterial(new T.MeshStandardMaterial({vertexColors:true,flatShading:true})),[0,0,0]);
  contour.closePath();
  contour.holes.push(new T.Path(pondOutline()));
  const ledge=k.geometry(new T.ExtrudeGeometry(contour,{depth:.32,bevelSize:.05,bevelThickness:.035,bevelSegments:1}));
  ledge.rotateX(-Math.PI/2);
  k.mesh(group,ledge,k.material('#677b3d'),[0,-.415,0]);
  for (let i=0;i<68;i++) {
    const a=i*Math.PI*2/68+rand()*.038, x=Math.cos(a), z=Math.sin(a), radius=ridgeRadius(a);
    const gate=Math.abs(x*radius)<2 && z>0;
    const rise=1.24+rand()**2*1.86, width=.89+rand()*1.23;
    const r=radius-.87;
    const column=k.mesh(group,crag,stone[i%4],[x*r,-rise-.32,z*r],[width*.82,rise+.32,width]);
    column.rotation.set(.15*z,-a,-.2*x);
    if (gate) continue;
    // Low, overlapping patches follow a long undulation instead of a row of mounds.
    const h=.22+.13*Math.cos(5*a)+.13*rand();
    k.mesh(group,crag,moss[Math.floor(i/5)%3],[x*r,-.13,z*r],[1.31,h,1.83]).rotation.y=-a;
    for(let j=0; j<4; j++){
      const at=a+.021*j, dist=ridgeRadius(at)-.4-rand()*1.25;
      const px=Math.cos(at)*dist, pz=Math.sin(at)*dist;
      plants.push([px,h-.25,pz,.33+rand()*.72]);
      if (!j && i%3!==0) shrubs.push([px,h-.18,pz,.77+rand()*.82]);
      if (i%7<3 && !j) for (let l=0; l<17; l++) {
        const xx=px+rand()-.5, zz=pz+rand()-.5, stemHeight=.32+rand()*.54;
        k.mesh(group,stem,moss[1],[xx,stemHeight/2+.02,zz],[1,stemHeight,1]);
        k.mesh(group,flower,blossom[(i+l)%3],[xx,stemHeight+.02,zz],[.093,.07,.093]);
      }
    }
    if (i%4===0) {
      const boulder=k.mesh(group,crag,stone[(i+1)%3],[x*r,.04,z*r],[.59,.63+rand(),.54]);
      boulder.rotation.set(.23,a,.3);
    }
  }
  // Trailing ground cover softens the seam between the lawn and the exposed cliff.
  // Use the existing moss materials so the vines merge into the static batches.
  const vineRandom = random(128);
  for (let i=0; i<37; i++) {
    const angle = i*2*Math.PI/37 + .09*vineRandom();
    if (Math.abs(Math.cos(angle))<.19 && Math.sin(angle)>0) continue;
    const length = 3 + Math.floor(9*vineRandom());
    for (let j=0; j<length; j++) {
      const a = angle + .016*Math.sin(j*.86+i);
      const r = ridgeRadius(a) + .12 + .45*Math.min(1,j/3);
      const size = .48*(1-j/length) + .09;
      const leaf = k.mesh(group,crag,moss[(i+j)%3],
        [Math.cos(a)*r,-.18-j*.235,Math.sin(a)*r],[size,.28,size*.79]);
      leaf.rotation.set(vineRandom(),a,vineRandom()*.7);
    }
  }
  // Leave the approach open, with uneven stone steps cut into the moss.
  for(let i=0;i<7;i++) {
    k.block(group,[0,.048-Math.max(i-4,0)*.108,11.33+i*.5],[2.58+.24*Math.cos(i),.15,.55],stone[2]);
  }
  k.batch(group);
  group.add(Planting(k,plants),Shrubbery(k,shrubs));
  const pine = createGardenPine(k);
  for (const [x,z,s,bearing] of [[-11,-12,1.54,.8],[-8.5,-12.6,.88,2.1],[10.6,-12.1,1.3,2.6],[12,-8.9,.84,1.3],[-12.5,3.2,.72,-1.2]]) {
    const tree=pine.clone();
    tree.scale.setScalar(s); tree.position.set(x,.02,z); tree.rotation.y=bearing;
    group.add(tree);
  }
  group.traverse(node => { node.userData.decorative=true; node.castShadow=false; });
  return group;
}
