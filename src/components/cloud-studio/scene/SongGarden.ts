import * as T from 'three';
import { Kit, random } from './kit';
import type { Point } from '../config';

export type BambooCane = [number, number, number]; // x, z, height above the bed

/** Uneven canes carry connected, drooping leaf sprays; depth can be restricted at windows. */
export function Bamboo(k: Kit, canes: BambooCane[], seed = 1853, baseY = .06, xSpread = 1, zSpread = 1) {
  const group = new T.Group(); group.name = 'LivingBamboo'; group.userData.decorative = true;
  const rand = random(seed), rootRand = random(seed + 619), stem = k.material('#65745c', .94), joint = k.material('#939b79', .98);
  const caneGeometry = k.geometry(new T.CylinderGeometry(.92, 1, 1, 8)), twigGeometry = k.geometry(new T.CylinderGeometry(.7, 1, 1, 5));
  const up = new T.Vector3(0, 1, 0), leafAxis = new T.Vector3(0, 0, 1);
  const sprays: { start: T.Vector3; middle: T.Vector3; tip: T.Vector3; angle: number; vigor: number; droop: number }[] = [];
  const rod = (from: T.Vector3, to: T.Vector3, radius: number) => {
    const delta = to.clone().sub(from), mesh = k.mesh(group, twigGeometry, stem, from.clone().add(to).multiplyScalar(.5).toArray() as Point, [radius, delta.length(), radius]);
    mesh.quaternion.setFromUnitVectors(up, delta.normalize());
  };
  // Separate shallow soil lobes stay inside each cane's existing planting strip.
  const rootEarth = k.material('#76705a', 1), sheath = k.material('#8b8865', .98);
  rootEarth.bumpMap = k.palette.stone.bumpMap; rootEarth.bumpScale = .006;
  const rootGeometry = k.geometry(new T.CylinderGeometry(.7, 1, 1, 8));
  const rootLitter: Point[] = [];
  canes.forEach(([x, z, height], cane) => {
    const rootRadius = .16 + rootRand() * .07;
    const root = k.mesh(group, rootGeometry, rootEarth, [x, baseY + .002, z], [rootRadius * xSpread, .018, rootRadius * zSpread]);
    root.rotation.y = rootRand() * Math.PI;
    const collar = k.mesh(group, caneGeometry, sheath, [x, baseY + .045, z], [.037, .085, .037]); collar.rotation.z = (rootRand() - .5) * .12;
    if (cane % 3 === 0) {
      const shoot = k.mesh(group, rootGeometry, sheath, [x + .105 * xSpread, baseY + .085, z - .075 * zSpread], [.025, .17, .025]); shoot.rotation.z = -.14;
    }
    for (let i = 0; i < 5; i++) {
      const angle = rootRand() * Math.PI * 2, radius = rootRadius * (.3 + rootRand() * .65);
      rootLitter.push([x + Math.cos(angle) * radius * xSpread, baseY + .014, z + Math.sin(angle) * radius * zSpread]);
    }
    const leanX = (rand() - .5) * .27 * xSpread, leanZ = (rand() - .5) * .24 * zSpread;
    const point = (t: number) => new T.Vector3(x + leanX * t + Math.sin(t * Math.PI) * .035 * xSpread, baseY + height * t, z + leanZ * t + Math.sin(t * Math.PI) * .025 * zSpread);
    const nodes: number[] = [0];
    for (let h = .34 + rand() * .08; h < height; h += .34 + rand() * .1) nodes.push(h / height);
    nodes.push(1);
    for (let i = 1; i < nodes.length; i++) {
      const from = point(nodes[i - 1]), to = point(nodes[i]), delta = to.clone().sub(from), center = from.clone().add(to).multiplyScalar(.5);
      const radius = (.022 + (1 - nodes[i]) * .006) * (.87 + cane % 3 * .07) * T.MathUtils.clamp((1-nodes[i])/.26,.16,1);
      const segment = k.mesh(group, caneGeometry, stem, center.toArray() as Point, [radius, delta.length() - .006, radius]); segment.quaternion.setFromUnitVectors(up, delta.clone().normalize());
      const ring = k.mesh(group, caneGeometry, joint, from.toArray() as Point, [radius * 1.08, .01, radius * 1.08]); ring.quaternion.copy(segment.quaternion);
    }
    const shootCount = cane % 3 === 0 ? 6 : cane % 3 === 1 ? 4 : 5;
    for (let shoot = 0; shoot < shootCount; shoot++) {
      const level = .34 + shoot * (.61 / (shootCount - 1)) + (rand() - .5) * .08;
      const node = Math.min(nodes.length - 2, Math.max(1, Math.round((nodes.length - 1) * level)));
      const start = point(nodes[node]), angle = cane * 2.399 + shoot * 2.15 + (rand() - .5) * .6, reach = (.31 + rand() * .28) * (shoot === 0 ? .74 : 1);
      const droop = (cane + shoot) % 3 === 0 ? -.19 : (cane + shoot) % 3 === 1 ? .09 : -.045;
      const tip = start.clone().add(new T.Vector3(Math.cos(angle) * reach * xSpread, droop + (rand() - .5) * .16, Math.sin(angle) * reach * zSpread));
      const middle = start.clone().lerp(tip, .58); middle.y += .035 + rand() * .07;
      rod(start, middle, .0055); rod(middle, tip, .0035); sprays.push({ start, middle, tip, angle, vigor: .68 + reach * .64, droop });
    }
  });
  k.batch(group);
  const positions: number[] = [], uv: number[] = [], indices: number[] = [];
  for (let row = 0; row <= 8; row++) {
    const t = row / 8, width = .085 * Math.pow(Math.sin(t * Math.PI), .8);
    for (const side of [-1, 0, 1]) {
      positions.push(side * width + .06 * Math.sin(t * Math.PI), .11 * Math.sin(t * Math.PI) - .18 * t * t - Math.abs(side) * .035 * Math.sin(t * Math.PI), t);
      uv.push((side + 1) / 2, t);
    }
    if (row < 8) { const a = row * 3; indices.push(a, a + 1, a + 3, a + 1, a + 4, a + 3, a + 1, a + 2, a + 4, a + 2, a + 5, a + 4); }
  }
  const leafGeometry = k.geometry(new T.BufferGeometry()); leafGeometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3)); leafGeometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); leafGeometry.setIndex(indices); leafGeometry.computeVertexNormals();
  const leafMaterial = k.material('#596f59', .95); leafMaterial.side = T.DoubleSide;
  leafMaterial.map = k.texture((ctx, size) => {
    const wash = ctx.createLinearGradient(0, 0, size, 0); wash.addColorStop(0, '#bfcaad'); wash.addColorStop(.5, '#e3e8cf'); wash.addColorStop(1, '#cad3b8'); ctx.fillStyle = wash; ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = '#6c80524d'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(size / 2, 0); ctx.lineTo(size / 2, size); ctx.stroke();
  }, 128);
  const leaves = new T.InstancedMesh(leafGeometry, leafMaterial, sprays.length * 8), transform = new T.Object3D(), twist = new T.Quaternion();
  sprays.forEach(({ start, middle, tip, angle, vigor, droop }, index) => {
    for (let i = 0; i < 8; i++) {
      const t = i < 6 ? .21 + Math.floor(i / 2) * .25 + (i % 2) * .085 : .92 + (i % 2) * .065, side = i % 2 ? 1 : -1;
      transform.position.copy(t < .58 ? start.clone().lerp(middle, t / .58) : middle.clone().lerp(tip, (t - .58) / .42));
      const bearing = angle + side * (i < 6 ? .65 + rand() * .42 : .2);
      const pitch = (i + index) % 4 === 0 ? .32 : (i + index) % 4 === 1 ? -.65 : -.24;
      const direction = new T.Vector3(Math.cos(bearing) * xSpread, pitch + droop + (rand() - .5) * .37, Math.sin(bearing) * zSpread), reach = direction.length();
      transform.quaternion.setFromUnitVectors(leafAxis, direction.normalize()); transform.quaternion.multiply(twist.setFromAxisAngle(leafAxis, (rand() - .5) * 1.65));
      const length = (.22 + rand() * .13) * vigor * (i % 2 ? .82 : 1.08); transform.scale.set(length * (1.05 + rand() * .3), length, length * reach); transform.updateMatrix(); leaves.setMatrixAt(index * 8 + i, transform.matrix);
      leaves.setColorAt(index * 8 + i, new T.Color().setHSL(.23 + rand() * .025, .1 + rand() * .05, .77 + rand() * .16));
    }
  });
  leaves.name = 'BambooLivingLeaves'; leaves.castShadow = true; leaves.receiveShadow = true; group.add(leaves);
  const dryMaterial = k.material('#9a8b61', 1); dryMaterial.side = T.DoubleSide;
  const dry = new T.InstancedMesh(leafGeometry, dryMaterial, rootLitter.length);
  rootLitter.forEach((point, index) => {
    transform.position.set(...point); transform.rotation.set(0, rootRand() * Math.PI * 2, 0);
    transform.scale.set(.16, .035, .12 + rootRand() * .055); transform.updateMatrix(); dry.setMatrixAt(index, transform.matrix);
  });
  dry.name = 'BambooRootLitter'; dry.receiveShadow = true; group.add(dry);
  return group;
}

/** A porous scholar's rock, filtered garden wall and living bamboo, all procedural. */
export function SongGarden(k: Kit) {
  const group = new T.Group(); group.name = 'SongGarden'; group.userData.decorative = true;
  const m = k.palette, rand = random(1853);
  const rockMaterial = k.material('#858a7b', .96);
  rockMaterial.map = k.texture((ctx, size) => {
    ctx.fillStyle = '#c6c7b6'; ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 9000; i++) {
      ctx.fillStyle = i % 3 ? '#6e776b28' : '#edf0d94f';
      ctx.fillRect(rand() * size, rand() * size, 1 + rand() * 3, 1 + rand() * 5);
    }
    ctx.strokeStyle = '#777e6d44'; ctx.lineWidth = 1;
    for (let j = 0; j < 18; j++) { const x = rand() * size; ctx.beginPath(); ctx.moveTo(x, 0); ctx.bezierCurveTo(x - 30, size * .3, x + 45, size * .6, x - 10, size); ctx.stroke(); }
  }, 512);
  rockMaterial.bumpMap = rockMaterial.map; rockMaterial.bumpScale = .025;
  const outline = new T.Shape();
  outline.moveTo(-.42, 0); outline.quadraticCurveTo(-.52, .12, -.31, .27);
  outline.bezierCurveTo(-.56, .48, -.6, .69, -.3, .83);
  outline.quadraticCurveTo(-.52, 1.08, -.32, 1.27);
  outline.quadraticCurveTo(-.15, 1.33, -.2, 1.62);
  outline.lineTo(-.05, 1.68); outline.quadraticCurveTo(.05, 1.42, .29, 1.51);
  outline.quadraticCurveTo(.5, 1.46, .35, 1.26);
  outline.bezierCurveTo(.17, 1.11, .51, .97, .38, .78);
  outline.quadraticCurveTo(.16, .68, .3, .5);
  outline.quadraticCurveTo(.48, .3, .2, .16); outline.lineTo(.37, 0); outline.closePath();
  for (const [x, y, rx, ry, angle] of [[-.2, .6, .16, .19, -.3], [.03, 1.12, .15, .17, .45], [.035, .35, .09, .1, -.1]]) {
    const hole = new T.Path(); hole.absellipse(x, y, rx, ry, 0, Math.PI * 2, false, angle); outline.holes.push(hole);
  }
  const geometry = k.geometry(new T.ExtrudeGeometry(outline, { depth: .35, bevelEnabled: true, bevelThickness: .065, bevelSize: .045, bevelSegments: 3, curveSegments: 24 }));
  const positions = geometry.attributes.position;
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i), y = positions.getY(i), z = positions.getZ(i);
    positions.setXYZ(i, x + Math.sin(y * 19 + z * 11) * .012, y + Math.sin(x * 14 + z * 23) * .009, z + Math.sin(y * 22 + x * 18) * .023);
  }
  geometry.computeVertexNormals();
  const rock = k.mesh(group, geometry, rockMaterial, [-.93, .16, 4.18]); rock.rotation.y = -.18;
  // One low companion anchors the vertical form rather than making a ring of ornaments.
  const companion = k.mesh(group, k.geometry(new T.IcosahedronGeometry(1, 2)), rockMaterial, [-1.48, .23, 4.45], [.36, .2, .28]); companion.rotation.y = .7;
  // The wall sits outside the room and does not cross its circular window.
  const wallShape = new T.Shape(); wallShape.moveTo(0, 0); wallShape.lineTo(3.6, 0); wallShape.lineTo(3.6, 1.9); wallShape.lineTo(0, 1.9); wallShape.closePath();
  const aperture = new T.Path(); aperture.moveTo(1.28, .69); aperture.lineTo(1.28, 1.56); aperture.lineTo(2.28, 1.56); aperture.lineTo(2.28, .69); aperture.closePath(); wallShape.holes.push(aperture);
  const wall = k.mesh(group, k.geometry(new T.ExtrudeGeometry(wallShape, { depth: .12, bevelEnabled: false })), m.plaster, [-7.47, .04, -.75]); wall.rotation.y = Math.PI / 2;
  k.block(group, [-7.4, 1.97, -2.55], [.33, .075, 3.78], m.dark);
  for (let z = -4.35; z < -.65; z += .2) k.block(group, [-7.4, 2.02, z], [.34, .022, .033], m.edge);
  for (const y of [.73, 1.6]) k.block(group, [-7.31, y, -2.53], [.035, .035, 1.04], m.wood);
  for (const z of [-2.03, -3.03]) k.block(group, [-7.31, 1.16, z], [.035, .89, .035], m.wood);
  for (const z of [-2.28, -2.53, -2.78]) k.block(group, [-7.31, 1.16, z], [.025, .86, .025], m.wood);
  for (const y of [.94, 1.37]) k.block(group, [-7.31, y, -2.53], [.025, .025, 1], m.wood);
  k.block(group, [-6.99, .67, -4.42], [.95, 1.3, .13], m.plaster);
  k.block(group, [-6.99, 1.35, -4.42], [1.03, .07, .31], m.dark);
  k.batch(group);
  // Uneven clumps leave gaps around the wall aperture and retain the existing planted strip.
  group.add(Bamboo(k, [[-7.06,-1.12,2.68],[-7.12,-1.63,3.27],[-6.99,-2.36,2.48],[-7.11,-2.79,3.42],[-7.02,-3.42,2.85],[-7.14,-3.87,3.12]], 1853, .06, .48, 1));
  group.add(Bamboo(k, [[2.65,-5.94,3.54],[3.05,-5.89,3.2],[3.38,-5.96,3.94],[3.96,-5.89,3.46],[4.22,-6.0,3.72]], 1854, .06, 1, .45));
  return { group };
}
