import * as T from 'three';
import { Kit } from './kit';

function linenCushion(k: Kit, parent: T.Group) {
  const cloth = k.ownMaterial(k.palette.linen.clone());
  cloth.color.set('#cec7b7'); cloth.roughness = .98; cloth.bumpScale = .0012;
  cloth.roughnessMap = null;
  const seam = k.material('#b6ad9b', .98);
  // A subdivided surface keeps the shallow seat depression continuous, including
  // the broad centre which a conventional rounded box leaves as two triangles.
  const seat = k.geometry(new T.BoxGeometry(.73, .12, 2.1, 20, 6, 52));
  const positions = seat.getAttribute('position'), normals = seat.getAttribute('normal');
  const point = new T.Vector3(), core = new T.Vector3(), normal = new T.Vector3();
  const radius = .055;
  const dent = (x: number, y: number, z: number) =>
    .014 * Math.exp(-x * x / .045 - z * z / .42) * T.MathUtils.smoothstep(y, .005, .06);
  for (let i = 0; i < positions.count; i++) {
    point.fromBufferAttribute(positions, i);
    core.set(T.MathUtils.clamp(point.x, -.365 + radius, .365 - radius), T.MathUtils.clamp(point.y, -.06 + radius, .06 - radius), T.MathUtils.clamp(point.z, -1.05 + radius, 1.05 - radius));
    normal.copy(point).sub(core).normalize();
    point.copy(core).addScaledVector(normal, radius);
    const { x, y, z } = point, step = .0001;
    const dx = (dent(x + step, y, z) - dent(x - step, y, z)) / (2 * step);
    const dy = (dent(x, y + step, z) - dent(x, y - step, z)) / (2 * step);
    const dz = (dent(x, y, z + step) - dent(x, y, z - step)) / (2 * step);
    const ny = normal.y / (1 - dy);
    normal.set(normal.x + dx * ny, ny, normal.z + dz * ny).normalize();
    positions.setXYZ(i, x, y - dent(x, y, z), z);
    normals.setXYZ(i, normal.x, normal.y, normal.z);
  }
  k.mesh(parent, seat, cloth, [7.57, .57, 2.65]);
  // A fine sewn edge follows the cushion's rounded perimeter without a noisy
  // fabric pattern or conspicuous decorative piping.
  const seamPoints: T.Vector3[] = [];
  for (let corner = 0; corner < 4; corner++) {
    const cx = corner === 0 || corner === 3 ? .31 : -.31;
    const cz = corner < 2 ? .995 : -.995;
    for (let j = 0; j <= 12; j++) {
      const angle = corner * Math.PI / 2 + j / 12 * Math.PI / 2;
      seamPoints.push(new T.Vector3(cx + Math.cos(angle) * radius, 0, cz + Math.sin(angle) * radius));
    }
  }
  const seatSeam = new T.CurvePath<T.Vector3>();
  seamPoints.forEach((p, i) => seatSeam.add(new T.LineCurve3(p, seamPoints[(i + 1) % seamPoints.length])));
  k.mesh(parent, k.geometry(new T.TubeGeometry(seatSeam, 160, .0018, 4, true)), seam, [7.57, .57, 2.65]);

  const pillow = k.geometry(new T.SphereGeometry(1, 40, 24));
  const pillowVertices = pillow.getAttribute('position');
  const stuffed = (value: number, exponent: number) => Math.sign(value) * Math.pow(Math.abs(value), exponent);
  for (let i = 0; i < pillowVertices.count; i++) {
    point.fromBufferAttribute(pillowVertices, i);
    pillowVertices.setXYZ(i, .3 * stuffed(point.x, .65), Math.max(-.1, .12 * point.y), .13 * stuffed(point.z, .72));
  }
  pillow.computeVertexNormals();
  k.mesh(parent, pillow, cloth, [7.58, .725, 1.91]);
  const pillowSeam = Array.from({ length: 64 }, (_, i) => {
    const angle = i / 64 * Math.PI * 2;
    return new T.Vector3(.3 * stuffed(Math.cos(angle), .65), 0, .13 * stuffed(Math.sin(angle), .72));
  });
  k.mesh(parent, k.geometry(new T.TubeGeometry(new T.CatmullRomCurve3(pillowSeam, true), 96, .0014, 4, true)), seam, [7.58, .725, 1.91]);
}

/** A cutaway tea pavilion: quiet grey eaves leave the tea setting visible. */
export function Porch(k: Kit) {
  const group = new T.Group(); group.name = 'TeaPorch'; group.userData.zone = 'terrace';
  const m = k.palette;
  const deck = k.material('#8f8975', .9); deck.map = m.oak.map; deck.bumpMap = m.oak.bumpMap; deck.bumpScale = .002;
  const tile = k.material('#59625b', .94), tileEdge = k.material('#687169', .92);
  const deckTones=[.98,1.015,1].map(tone=>{const finish=k.ownMaterial(deck.clone());finish.color.multiplyScalar(tone);return finish;});
  for (let i=0,x=5.15; x < 8.12; i++,x+=.19) k.timberBoard(group, [x, .105, 2.35], [.18, .045, 4.05], deckTones[i%3],i+7);
  for (const x of [5.12, 8.12]) for (const z of [.3, 4.25]) {
    k.rod(group, [x, .19, z], [x, 2.66, z], .055, m.wood);
    k.block(group, [x, .16, z], [.19, .15, .19], m.edge);
    k.block(group, [x, 2.56, z], [.24, .07, .24], m.wood);
    k.block(group, [x, 2.65, z], [.36, .07, .15], m.wood);
    const inward = x < 6 ? 1 : -1;
    k.rod(group, [x, 2.27, z], [x + inward * .3, 2.58, z], .025, m.wood);
  }
  for (const z of [.3, 4.25]) k.block(group, [6.62, 2.72, z], [3.48, .12, .14], m.wood);
  for (const x of [5.12, 8.12]) k.block(group, [x, 2.72, 2.27], [.13, .13, 4.5], m.wood);
  // Grey eaves surround the lighter woven shade.
  for (const side of [-1, 1]) {
    const x = 6.62 + side * 1.45;
    const band = k.block(group, [x, 2.91, 2.27], [.65, .055, 4.5], tile); band.rotation.z = -side * .18;
    for (let z = .04; z < 4.55; z += .17) {
      const ridge = k.block(group, [x, 2.952, z], [.69, .022, .035], tileEdge); ridge.rotation.z = -side * .18;
    }
    k.block(group, [6.62 + side * 1.77, 2.81, 2.27], [.045, .065, 4.56], tile);
  }
  for (const z of [.05, 4.49]) {
    k.block(group, [6.62, 2.88, z], [3.62, .065, .28], tile);
    for (let x = 4.86; x < 8.4; x += .18) k.block(group, [x, 2.93, z], [.032, .025, .31], tileEdge);
  }
  for (const z of [1.05, 2.25, 3.45]) k.block(group, [6.62, 2.77, z], [3.18, .055, .045], m.wood);
  // A complete light bamboo canopy spans between the grey eaves.
  const bamboo = k.material('#aaa58b', .94);
  for(let z=.27;z<4.32;z+=.14) k.rod(group,[5.47,2.91,z],[7.77,2.91,z],.012,bamboo);
  for(let x=5.55;x<7.75;x+=.38) k.rod(group,[x,2.93,.22],[x,2.93,4.32],.009,bamboo);
  // A pale bamboo blind filters the rear edge without closing the tea room.
  for (let y = 1.95; y < 2.55; y += .035) k.rod(group, [5.3, y, .34], [7.95, y, .34], .01, bamboo);
  for (const x of [5.53, 7.72]) k.rod(group, [x, 1.93, .37], [x, 2.58, .37], .007, m.wood);
  k.rod(group, [5.27, 1.94, .34], [7.98, 1.94, .34], .025, m.wood);
  // An open timber couch with an apron, slender legs and one linen bolster.
  for (const x of [7.3, 7.94]) for (const z of [1.62, 3.68]) k.block(group, [x, .31, z], [.075, .38, .075], m.wood);
  k.block(group, [7.61, .48, 2.65], [.85, .1, 2.25], m.wood);
  linenCushion(k, group);
  k.block(group, [7.22, .37, 2.65], [.035, .1, 2.13], m.wood);
  k.block(group, [7.97, .84, 2.65], [.06, .07, 2.26], m.wood);
  for (const z of [1.57, 2.65, 3.73]) k.block(group, [7.97, .69, z], [.045, .33, .045], m.wood);
  for (const z of [1.55, 3.75]) {
    k.block(group, [7.62, .78, z], [.78, .065, .06], m.wood);
    k.block(group, [7.25, .66, z], [.045, .24, .045], m.wood);
  }
  for (const z of [.55, 1.48, 2.41, 3.34, 4.12]) k.block(group, [8.12, .7, z], [.045, .72, .045], m.wood);
  for (const y of [.48, 1.07]) k.block(group, [8.12, y, 2.3], [.06, .055, 3.9], m.wood);
  k.batch(group);
  return { group };
}
