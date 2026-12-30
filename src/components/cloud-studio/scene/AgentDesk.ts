import * as T from 'three';
import { Kit, chair, cup } from './kit';
import type { Point } from '../config';

export function AgentDesk(k: Kit) {
  const group = new T.Group(); group.name = 'AgentDesk'; group.userData.zone = 'agents';
  group.position.set(-.8, .14, .65);
  const fixed = new T.Group(); group.add(fixed); const m = k.palette;
  k.timberTop(fixed, [0, 1.15, 0], [3.6, .09, 1.65], m.oak);
  for (const x of [-1.45, 1.45]) for (const z of [-.57, .57]) k.rod(fixed, [x, 0, z], [x, 1.15, z], .045);
  chair(k, fixed, [-.85, 0, .95], Math.PI); chair(k, fixed, [.8, 0, -1.2]);
  k.block(fixed, [-1.05, 1.23, -.15], [.67, .04, .5], m.dark);
  // A recessed keyboard, brass hinge and trackpad give the laptop its scale.
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 11; col++) {
      k.mesh(fixed, k.box, m.edge, [-1.05 + (col - 5) * .053, 1.254, -.269 + row * .05], [.046, .008, .04]);
    }
  }
  k.block(fixed, [-1.05, 1.252, .011], [.22, .005, .124], m.edge);
  k.rod(fixed, [-1.33, 1.25, -.34], [-.77, 1.25, -.34], .012, m.brass);
  const screen = k.block(fixed, [-1.05, 1.49, -.37], [.67, .45, .04], m.dark); screen.rotation.x = -.15;
  const workspace = k.material('#ffffff',.8,0,'#a5b8a4',.07);
  workspace.map = k.texture((ctx,size) => {
    ctx.fillStyle='#263b34';ctx.fillRect(0,0,size,size);ctx.scale(1,1.69);
    ctx.fillStyle='#adbaa3';ctx.fillRect(20,24,6,18);ctx.font='20px sans-serif';ctx.fillText('DARREN / WORK NOTES',40,40);
    ctx.fillStyle='#dcdcc7';ctx.font='30px serif';ctx.fillText('Ideas in progress',26,90);
    ctx.font='23px sans-serif';['AI + X','Datawhale','AGI Villa'].forEach((label,i)=>{const y=140+i*56;ctx.strokeStyle='#8b9f8b';ctx.strokeRect(28,y-16,15,15);ctx.fillText(label,61,y);ctx.fillStyle='#839984';ctx.fillRect(61,y+12,170+i*34,3);ctx.fillStyle='#dcdcc7';});
  },512);
  k.block(fixed, [-1.05, 1.5, -.34], [.59, .35, .015], workspace);
  cup(k, fixed, [1.3, 1.29, .45]);
  const pad = new T.Group();
  fixed.add(pad);
  pad.position.set(.09, 1.195, -.17);
  pad.rotation.y = -.2;
  k.block(pad, [0, .009, 0], [.61, .018, .49], m.green);
  k.block(pad, [0, .034, 0], [.58, .032, .46], m.paper);
  for (let row = 0; row < 5; row++) {
    const z = -.16 + .053 * row;
    k.mesh(pad, k.box, row === 1 ? m.clay : m.green, [-.219, .051, z], [.025, .002, .025]);
    const length = [.23, .33, .21, .29, .14][row];
    k.mesh(pad, k.box, m.edge, [-.17 + length / 2, .051, z], [length, .002, .007]);
  }
  k.rod(pad, [-.06, .065, .19], [.26, .065, .125], .013, m.teal);
  k.rod(pad, [.26, .065, .125], [.32, .065, .113], .014, m.brass);
  k.mesh(fixed, k.cylinder, m.brass, [1.4, 1.23, -.3], [.29, .035, .29]);
  k.mesh(fixed, k.cylinder, m.dark, [1.4, 1.255, -.3], [.26, .02, .26]);
  k.batch(fixed);fixed.scale.y=.68;
  k.contact(group,[0,.008,0],4.3,2.5,.28);
  const network = new T.Group(); network.position.set(1.4, 1.12, -.3);network.scale.setScalar(.26); group.add(network);
  const pearl=k.material('#a8c7b7',.45,.12,'#79a393',.12),warmPearl=k.material('#d9c9a1',.55,.1,'#b49b62',.12);
  const core = k.mesh(network, k.geometry(new T.SphereGeometry(.2,32,24)), pearl, [0, 0, 0]);
  const positions: Point[] = Array.from({ length: 9 }, (_, i) => {
    const theta = i / 9 * Math.PI * 2; return [Math.cos(theta) * .76, Math.sin(i * 2.4) * .38, Math.sin(theta) * .76];
  });
  const lineMaterial = k.ownMaterial(new T.LineBasicMaterial({ color: '#9b987a', transparent: true, opacity: .45 }));
  const points: T.Vector3[] = [];
  positions.forEach((p, i) => {
    k.mesh(network, k.sphere, i % 3 === 0 ? warmPearl : pearl, p, [.07, .07, .07]);
    points.push(new T.Vector3(), new T.Vector3(...p), new T.Vector3(...p), new T.Vector3(...positions[(i + 1) % positions.length]));
  });
  network.add(new T.LineSegments(k.geometry(new T.BufferGeometry().setFromPoints(points)), lineMaterial));
  const travelers = positions.slice(0, 5).map(() => k.mesh(network, k.sphere, m.paper, [0, 0, 0], [.028, .028, .028]));
  const orbit = k.mesh(network, k.geometry(new T.TorusGeometry(.95, .008, 5, 64)), m.brass, [0, 0, 0]); orbit.rotation.x = Math.PI / 2.5;
  // The living network sits within fine bronze rings, echoing an astronomical instrument.
  for(const angle of [0,Math.PI/2]) {
    const ring=k.mesh(network,k.geometry(new T.TorusGeometry(.86,.011,6,64)),m.brass,[0,0,0]);ring.rotation.y=angle;
  }
  return { group, update(time: number) {
    network.rotation.y = time * .15; network.position.y = 1.12 + Math.sin(time * .7) * .012;
    core.rotation.y = time * .3;
    travelers.forEach((mesh, i) => { const t = (time * .25 + i / 5) % 1; mesh.position.set(...positions[i]).multiplyScalar(t); });
  } };
}
