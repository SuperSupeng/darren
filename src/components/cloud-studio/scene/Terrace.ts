import * as T from 'three';
import { Kit, chair } from './kit';
import { TeaService } from './TeaService';

export function Terrace(k: Kit) {
  const group = new T.Group(); group.name = 'Terrace'; group.userData.zone = 'terrace';
  const m = k.palette;
  const furniture = new T.Group(); group.add(furniture);
  const teaChair = chair(k, furniture, [5.7, .12, 2.1], .5); teaChair.scale.y = .7;
  for (const x of [-.31,.31]) {
    k.block(teaChair,[x,.92,-.015],[.045,.045,.6],m.wood);
    k.rod(teaChair,[x,.6,.25],[x,.92,.25],.02,m.wood);
  }
  const table=new T.Group();table.name='TeaTable';table.position.set(-.15,0,.15);furniture.add(table);
  k.mesh(table, k.cylinder, m.wood, [6.45, .62, 3.05], [.55, .07, .55]);
  for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3; k.rod(table, [6.45 + Math.cos(a) * .3, .15, 3.05 + Math.sin(a) * .3], [6.45 + Math.cos(a) * .24, .59, 3.05 + Math.sin(a) * .24], .035, m.wood); }
  // Tea has moving parts, so it is attached outside the static furniture batch.
  const service = TeaService(k); group.add(service.group);
  service.group.position.set(6.3, .658, 3.2); service.group.scale.setScalar(.85);
  const frontGlow = k.ownMaterial(m.glow.clone()); frontGlow.emissiveIntensity = .6;
  for (const [x, z, scale] of [[7.9, -3.3, 1], [8.08, 4.35, .72]]) {
    const height = (y: number) => .12 + (y - .12) * scale;
    k.block(furniture, [x, height(.55), z], [.38 * scale, .8 * scale, .38 * scale], m.dark);
    k.block(furniture, [x, height(.57), z], [.395 * scale, .43 * scale, .395 * scale], scale < 1 ? frontGlow : m.glow);
    k.block(furniture, [x, height(.99), z], [.52 * scale, .08 * scale, .52 * scale], m.dark);
  }
  k.batch(furniture);
  k.contact(group,[6.4,.018,-1.3],2.6,2.6,.19);
  return {
    group,
    get teaState() { return service.teaState; },
    pourTea: service.pourTea, resetTea: service.resetTea,
    update(time: number, dt = 1 / 60, immediate = false) {
      return service.update(time, dt, immediate);
    },
  };
}
