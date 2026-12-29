import * as T from 'three';
import { Kit, random } from './kit';
import { Planting, type PlantPatch } from './Planting';
import { Bamboo } from './SongGarden';

/** Close planting gives the distant mountain landscape a foreground. */
export function Garden(k: Kit) {
  const group=new T.Group();group.name='WindowGarden';group.userData.decorative=true;
  const rand=random(89),m=k.palette;
  for(const [x,z,w,d] of [[-7.02,-1.5,.85,5.2],[-3.8,-5.7,4.5,1.05]]){
    k.block(group,[x,.08,z],[w,.21,d],m.wood);k.block(group,[x,.2,z],[w-.07,.03,d-.07],m.dark);
  }
  const planting: PlantPatch[] = [];
  for (let i = 0; i < 28; i++) {
    const back = i >= 16;
    planting.push([back ? -5.8 + rand() * 4.1 : -7.15 + rand() * .15, .22, back ? -5.95 + rand() * .15 : -3.9 + rand() * 4.7, .28 + rand() * .48]);
  }
  for(let i=0;i<12;i++){
    const rock=k.mesh(group,k.geometry(new T.DodecahedronGeometry(.18,1)),m.edge,[-7.02+Math.sin(i)*.15,.28,-3.8+i*.38],[.6+rand()*.6,.45+rand()*.3,.7+rand()*.5]);rock.rotation.y=i;
  }
  // The window clump uses the same connected leaf sprays, kept behind the wall plane.
  k.batch(group);
  group.add(Bamboo(k, [[-5.0,-5.23,2.4],[-4.28,-5.25,2.7],[-3.56,-5.21,2.5]], 189, .2, 1, .15));
  group.add(Planting(k, planting, 94)); return {group};
}
