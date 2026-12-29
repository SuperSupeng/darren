import * as T from 'three';
import { Kit, random } from './kit';
import { Planting, Shrubbery, type PlantPatch } from './Planting';

/** A planted ledge grounds the house; the walkable deck remains above the garden. */
export function Landscape(k: Kit) {
  const group = new T.Group(); group.name = 'MountainGarden'; group.userData.decorative = true;
  const rand = random(318), m = k.palette, soil = k.material('#7b806a', .98), rock = k.material('#798176', .96), moss = k.material('#778764', 1);
  const groundCoverGeometry = k.geometry(new T.SphereGeometry(1, 16, 8));
  const contour = new T.Shape();
  contour.moveTo(-7.9, 4.8); contour.quadraticCurveTo(-5.9, 6.7, -1.5, 6.2); contour.quadraticCurveTo(5.8, 6.9, 8.25, 4.2);
  contour.quadraticCurveTo(9.4, 1.6, 8.9, -3.6); contour.quadraticCurveTo(8.7, -6.5, 5.1, -5.8);
  contour.quadraticCurveTo(1.7, -6.8, -2.8, -5.8); contour.quadraticCurveTo(-7.9, -6, -8.35, -2.9); contour.quadraticCurveTo(-8.9, 1.6, -7.9, 4.8);
  const earth = k.geometry(new T.ExtrudeGeometry(contour, { depth: .4, bevelEnabled: true, bevelSegments: 3, steps: 1, bevelSize: .14, bevelThickness: .12, curveSegments: 16 })); earth.rotateX(-Math.PI / 2);
  k.mesh(group, earth, soil, [0, -.6, 0]);
  const rockGeometry = k.geometry(new T.IcosahedronGeometry(1, 2));
  const vertex = rockGeometry.attributes.position;
  for (let i = 0; i < vertex.count; i++) { const x = vertex.getX(i), y = vertex.getY(i), z = vertex.getZ(i), n = 1 + .09 * Math.sin(x * 9 + z * 7) * Math.cos(y * 8); vertex.setXYZ(i, x * n, y * n, z * n); }
  const patches: PlantPatch[] = [], shrubs: PlantPatch[] = [];
  // Background growth stays at the rear. The foreground has one composed arrival garden.
  const beds = [[-7.35, -3.5, 1.2], [-7.6, .4, .7], [6.5, -4.9, 1.2]];
  for (const [cx, cz, radius] of beds) {
    shrubs.push([cx - radius * .2, -.1, cz - radius * .3, radius * (cz > 4 ? .45 : .65)]);
    for (let n = 0; n < 3; n++) k.mesh(group, groundCoverGeometry, moss, [cx + Math.cos(n * 2.1) * radius * .35, -.16, cz + Math.sin(n * 2.1) * radius * .3], [radius * .85, .14 + n * .025, radius * .6]);
    for (let i = 0; i < 1; i++) {
      const angle = rand() * Math.PI * 2, r = rand() * radius, x = cx + Math.cos(angle) * r, z = cz + Math.sin(angle) * r;
      const scale = (.23 + rand() * .42) * (cz > 4 ? .65 : 1), stone = k.mesh(group, rockGeometry, rock, [x, -.17 + scale * .2, z], [scale * 1.2, scale * .55, scale]); stone.rotation.y = rand() * 6;
      if (i % 2 === 0) k.mesh(group, groundCoverGeometry, moss, [x - .06, scale * .48 - .08, z], [scale * .8, .07, scale * .65]);
      patches.push([x + scale * .6, -.07, z - scale * .5, .45 + rand() * .3]);
    }
  }
  for (const [x, z, width, depth] of [[-7.5, -1.6, .62, 2.4], [8.1, -3.5, .65, 1.5]]) {
    k.mesh(group, groundCoverGeometry, moss, [x, -.17, z], [width, .16, depth]);
  }
  const treeBed = new T.Shape(); treeBed.moveTo(5.22, 2.3); treeBed.quadraticCurveTo(6.6, 2.8, 7.55, 2.1); treeBed.quadraticCurveTo(8.1, .8, 7.35, .1); treeBed.quadraticCurveTo(6.2, -.25, 5.25, .65); treeBed.quadraticCurveTo(5, 1.7, 5.22, 2.3);
  const bedGeometry = k.geometry(new T.ExtrudeGeometry(treeBed, { depth: .045, bevelEnabled: true, bevelSize: .06, bevelThickness: .02, bevelSegments: 2, curveSegments: 12 })); bedGeometry.rotateX(-Math.PI / 2);
  k.mesh(group, bedGeometry, moss, [0, .09, 0]);
  for (const [x, y, z, sx, sy, sz, angle] of [[5.8, .2, -1.15, .55, .28, .3, .5], [6.9, .17, -.5, .27, .16, .21, -.4], [6.8, .18, -2.1, .36, .22, .27, .1]]) {
    const stone = k.mesh(group, rockGeometry, rock, [x, y, z], [sx, sy, sz]); stone.rotation.y = angle;
  }
  patches.push([5.4, .13, -1.9, .45], [6, .13, -.55, .28], [7.2, .13, -1.7, .34]);
  shrubs.push([7.05, .13, -2.05, .65], [5.7, .13, -2.3, .4]);
  k.batch(group);
  group.add(Planting(k, patches), Shrubbery(k, shrubs));
  // Small gravel uses one instanced draw, with deliberate gaps around roots.
  const pebbles = new T.InstancedMesh(k.geometry(new T.IcosahedronGeometry(1, 0)), m.stone, 180), transform = new T.Object3D();
  for (let i = 0; i < 180; i++) {
    const a = rand() * Math.PI * 2, r = .3 + Math.sqrt(rand()) * .78;
    transform.position.set(6.4 + Math.cos(a) * r, .11, -1.3 + Math.sin(a) * r * .85); transform.rotation.set(rand(), rand() * 6, rand());
    const size = .025 + rand() * .035; transform.scale.set(size * 1.4, size * .55, size); transform.updateMatrix(); pebbles.setMatrixAt(i, transform.matrix);
  }
  pebbles.receiveShadow = true; group.add(pebbles);
  return { group };
}
