import * as T from 'three';
import { Kit, random } from './kit';
import { Planting, Shrubbery } from './Planting';

/** A small arrival court connects the front door, planted island and tea porch. */
export function ArrivalGarden(k: Kit) {
  const group = new T.Group(); group.name = 'ArrivalCourt'; group.userData.decorative = true;
  const m = k.palette, rand = random(651);
  const gravel = k.material('#b5b5a4', .98), earth = k.material('#768267', 1), stone = k.material('#798176', .91);
  gravel.map = k.texture((ctx, size) => {
    ctx.fillStyle = '#d8d7c8'; ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 7000; i++) { ctx.fillStyle = i % 3 ? '#9c9e8c44' : '#f8f3df88'; ctx.fillRect(rand() * size, rand() * size, 1 + rand() * 2, 1 + rand() * 2); }
  }, 512); gravel.bumpMap = gravel.map; gravel.bumpScale = .008;
  const court = new T.Shape();
  court.moveTo(-6.2, -2.96); court.lineTo(1.12, -2.96); court.lineTo(1.12, -3.95); court.quadraticCurveTo(3.6, -4.45, 5.7, -3.88);
  court.quadraticCurveTo(7.2, -4.45, 6.15, -5.15); court.quadraticCurveTo(4.9, -5.95, 2.2, -5.95);
  court.quadraticCurveTo(-.7, -5.92, -3.9, -5.3); court.quadraticCurveTo(-6.4, -4.9, -6.2, -2.96);
  const courtGeometry = k.geometry(new T.ExtrudeGeometry(court, { depth: .22, bevelEnabled: true, bevelSize: .035, bevelThickness: .025, bevelSegments: 2, curveSegments: 16 })); courtGeometry.rotateX(-Math.PI / 2);
  k.mesh(group, courtGeometry, gravel, [0, -.18, 0]);
  // One planted island has a large quiet stone, small companions and varied foliage.
  const bed = new T.Shape(); bed.moveTo(-3.4, -3.5); bed.quadraticCurveTo(-1.8, -3.15, -.65, -3.6); bed.quadraticCurveTo(.6, -4.05, .15, -4.7); bed.quadraticCurveTo(-.8, -5.35, -2.3, -5.2); bed.quadraticCurveTo(-3.75, -4.95, -3.4, -3.5);
  const bedGeometry = k.geometry(new T.ExtrudeGeometry(bed, { depth: .065, bevelEnabled: true, bevelSize: .09, bevelThickness: .025, bevelSegments: 2, curveSegments: 14 })); bedGeometry.rotateX(-Math.PI / 2);
  k.mesh(group, bedGeometry, earth, [0, .04, 0]);
  const boulder = k.geometry(new T.IcosahedronGeometry(1, 2));
  for (const [x, y, z, sx, sy, sz, rotation] of [[-.7, .17, 4.35, .74, .25, .4, .45], [-1.4, .12, 4.94, .31, .13, .25, -.5], [-3.03, .13, 4.7, .19, .14, .25, .4]]) {
    const rock = k.mesh(group, boulder, stone, [x, y, z], [sx, sy, sz]); rock.rotation.y = rotation;
  }
  // A compact water basin is readable as water; it no longer pretends to be a path.
  k.block(group, [-4.85, .1, 3.85], [2.22, .17, 1.48], m.edge);
  const water = k.material('#527d75', .2, .32);
  water.map = k.texture((ctx, size) => {
    ctx.fillStyle = '#aec7ba'; ctx.fillRect(0, 0, size, size); ctx.lineWidth = 1;
    for (let y = 0; y < size; y += 11) { ctx.strokeStyle = '#ecedd574'; ctx.beginPath(); for (let x = 0; x <= size; x += 4) { const yy = y + Math.sin(x * .07 + y) * 2; if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy); } ctx.stroke(); }
  }); water.bumpMap = water.map; water.bumpScale = .006;
  k.block(group, [-4.85, .192, 3.85], [2.03, .014, 1.28], water);
  for(const x of [-5.92,-3.78]) k.block(group,[x,.23,3.85],[.09,.13,1.48],m.stone);
  for(const z of [3.15,4.55]) k.block(group,[-4.85,.23,z],[2.22,.13,.09],m.stone);
  for (const [x, z, size] of [[-5.45, 4.14, .15], [-5.14, 4.06, .1]]) { const leaf = k.mesh(group, k.geometry(new T.CircleGeometry(size, 24, .1, Math.PI * 1.85)), m.green, [x, .203, z]); leaf.rotation.x = -Math.PI / 2; }
  // Two short branches of stepping stones describe the arrival and the invitation to tea.
  for (const [x, z, width, depth, angle] of [[2.4, 5.42, 1.35, .65, -.035], [2.4, 4.58, 1.35, .65, .025], [2.4, 3.8, 1.35, .65, 0], [3.65, 4.55, .82, .62, .08], [4.7, 4.48, .82, .62, -.05], [5.75, 4.32, .82, .62, -.1]]) {
    const step = k.block(group, [x, .09, z], [width, .09, depth], m.stone); step.rotation.y = angle;
  }
  // A restrained personal marker gives the arrival court a destination.
  k.block(group, [.88, .48, 4.65], [.075, .84, .075], m.wood);
  k.block(group, [.88, .88, 4.65], [.66, .35, .065], m.wood);
  const sign = k.material('#ffffff'); sign.map = k.texture((ctx, size) => {
    ctx.fillStyle = '#e3ddcb'; ctx.fillRect(0, 0, size, size); ctx.fillStyle = '#3f5143'; ctx.textAlign = 'center';
    ctx.font = `${size * .15}px serif`; ctx.fillText('云间', size / 2, size * .41);
    ctx.font = `${size * .05}px serif`; ctx.fillText('DARREN · STUDIO', size / 2, size * .71);
    ctx.fillRect(size * .35, size * .49, size * .3, 1.5);
  }, 512);
  k.mesh(group, k.geometry(new T.PlaneGeometry(.6, .29)), sign, [.88, .88, 4.687]);
  k.batch(group);
  group.add(Planting(k, [[-3.15, .12, 3.85, .42], [-2.7, .12, 4.65, .3], [-1.7, .12, 4.95, .25], [-.12, .12, 4.2, .28], [-1.1, .12, 3.55, .44]], 632));
  group.add(Shrubbery(k, [[-2.25, .11, 3.95, .86], [-2.8, .1, 4.55, .46], [-1.7, .11, 3.6, .4]], 748));
  return { group };
}
