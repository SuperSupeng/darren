import * as T from 'three';
import { Kit, random } from './kit';
import type { Point } from '../config';

// All trunks sit beyond the walking perimeter. The taller branches lean into the garden.
const trees = [
  [-12.2,6.8,1.15,.045], [12.13,4.65,1.08,.026], [-6.8,-12.24,1.36,.075],
  [5.16,-12.27,1.28,.094], [12.7,-5.5,.84,.073], [-12.75,-4.1,.75,.02],
  [-8.75,12.12,.64,.105], [5.8,12.38,.57,.04],
] as const;
const leafShape = new T.Shape();
leafShape.moveTo(0,-.7);
for (const [x,y] of [[-.18,-.3],[-.93,-.1],[-.46,.09],[-.86,.68],[-.23,.43],[0,1.15],
  [.23,.43],[.86,.68],[.46,.09],[.93,-.1],[.18,-.3]]) leafShape.lineTo(x,y);
leafShape.closePath();

export function autumn(k:Kit) {
  const group=new T.Group(), rand=random(1041);
  group.name='MapleGrove';
  const bark=k.material('#593826'), branch=k.geometry(new T.CylinderGeometry(.62,1,1,7));
  const crownMaterial=k.ownMaterial(new T.MeshStandardMaterial({flatShading:true,roughness:.94}));
  const gold=k.ownMaterial(new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.85}));
  const cut=k.geometry(new T.ShapeGeometry(leafShape)), leafCount=26, forks=13, crowns=trees.length*forks*3;
  const clusters=new T.InstancedMesh(k.leaf,crownMaterial,crowns);
  const leaves=new T.InstancedMesh(cut,gold,crowns*leafCount);
  const frame=new T.Object3D(), color=new T.Color();
  const up=new T.Vector3(0,1,0);
  const limb=(from:Point,to:Point,r:number)=>{
    const a=new T.Vector3(...from), b=new T.Vector3(...to), v=b.clone().sub(a);
    const log=k.mesh(group,branch,bark,a.lerp(b,.5).toArray(),[r,v.length()+r*.65,r]);
    log.quaternion.setFromUnitVectors(up,v.normalize());
  };
  let n=0;
  for (const [x,z,s,hue] of trees) {
    const lean=-Math.sign(x), foot:Point=[x,-.1,z], knee:Point=[x-.19*lean,1.22*s,z+.2*s];
    const fork:Point=[x+lean*.26*s,2.5*s,z-.07*s], leader:Point=[x+.48*lean*s,4.25*s,z-.3*s];
    limb(foot,knee,.24*s); limb(knee,fork,.17*s); limb(fork,leader,.108*s);
    for(let j=0;j<forks;j++) {
      const a=2.4*j+rand()*.52, u=Math.cos(a), v=Math.sin(a), f=j/(forks-1);
      const span=s*(2.12-1.84*f+.37*rand()), origin=f<.55?fork:leader;
      const end:Point=[origin[0]+u*span,(3.18+f*2.44+.49*rand())*s,origin[2]+v*span];
      const joint:Point=[origin[0]+span*u*.63,origin[1]+(end[1]-origin[1])*.28,origin[2]+span*v*.45];
      limb(origin,joint,.072*s); limb(joint,end,.043*s);
      for (let side=-1;side<=1;side++) {
        const cx=end[0]+side*v*s*.66, cy=end[1]-.45*s*Math.abs(side), cz=end[2]-side*u*s*.66;
        if (side) limb(joint,[cx,cy,cz],.029*s);
        const size=s*(.67+rand()*.38);
        const base=hue+.028*f+.026*(rand()-.5);
        frame.position.set(cx,cy,cz); frame.scale.set(size,.51*size,.86*size);
        frame.rotation.set(rand()*.42-.21,a,.2*rand()-.1); frame.updateMatrix();
        clusters.setMatrixAt(n,frame.matrix);
        clusters.setColorAt(n,color.setHSL(base,.87,.25+rand()*.14,T.SRGBColorSpace));
        // Smaller sprays on the surface break up the silhouette without separate draw calls.
        for(let i=0;i<leafCount;i++) {
          const angle=i*2.4, dy=rand()*1.85-.85, dr=size*Math.sqrt(1-dy*dy);
          frame.position.set(cx+dr*Math.cos(angle),cy+dy*size*.54,cz+dr*Math.sin(angle));
          frame.rotation.set(rand()*Math.PI,angle,rand()*2);
          frame.scale.setScalar(size*(.12+rand()*.17)); frame.updateMatrix();
          const index=n*leafCount+i;
          leaves.setMatrixAt(index,frame.matrix);
          leaves.setColorAt(index,color.setHSL(base+dy*.025,.91,.43+.09*rand()+dy*.07,T.SRGBColorSpace));
        }
        n++;
      }
    }
  }
  k.batch(group);
  clusters.castShadow=true; clusters.receiveShadow=true;
  group.add(clusters,leaves);
  const drifting=new T.InstancedMesh(cut,gold,52);
  drifting.instanceMatrix.setUsage(T.DynamicDrawUsage);
  drifting.frustumCulled=false;
  group.add(drifting);
  group.traverse(item=>{ item.userData.decorative=true; });
  const seeds=Array.from({length:drifting.count},(_,i)=>{
    drifting.setColorAt(i,color.setHSL(.025+.078*rand(),.95,.56,T.SRGBColorSpace));
    return [rand(),rand(),rand(),rand()];
  });
  function update(time:number) {
    seeds.forEach(([phase,speed,depth,spin],i)=>{
      const p=(phase+time*(.065+.044*speed))%1, t=phase*10+time;
      const side=i%2?1:-1;
      frame.position.set(side*(10.9-p*(5+speed*5))+.78*Math.sin(t*1.62),5.4-5.67*p+.1*Math.sin(t*1.9),3+depth*8+1.1*Math.cos(t*.94));
      frame.scale.setScalar((.043+.058*spin)*Math.min(1,p*8));
      frame.rotation.set(t+speed,time*1.22,Math.sin(t)*1.1+spin*3); frame.updateMatrix();
      drifting.setMatrixAt(i,frame.matrix);
    });
    drifting.instanceMatrix.needsUpdate=true;
  }
  update(0);
  return { group,update };
}
