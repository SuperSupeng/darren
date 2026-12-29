import * as T from 'three';
import { Kit, random } from './kit';

export type PlantPatch = [number, number, number, number]; // x, y, z, height

/** Broad, curved leaves: a few readable silhouettes, rather than a field of needles. */
export function Planting(k: Kit, patches: PlantPatch[], seed = 207) {
  const group = new T.Group(); group.name = 'Understory'; group.userData.decorative = true;
  const rand = random(seed), positions: number[] = [], uv: number[] = [], indices: number[] = [];
  for (let row = 0; row <= 10; row++) {
    const t = row / 10, width = .14 * Math.pow(Math.sin(t * Math.PI), .7) + .003;
    for (const side of [-1, 0, 1]) {
      positions.push(side * width + Math.sin(t * Math.PI) * .035, t * .9 - Math.abs(side) * Math.sin(t * Math.PI) * .028, -.48 * t * t + Math.abs(side) * Math.sin(t * Math.PI) * .038);
      uv.push((side + 1) / 2, t);
    }
    if (row < 10) { const a = row * 3; indices.push(a, a + 1, a + 3, a + 1, a + 4, a + 3, a + 1, a + 2, a + 4, a + 2, a + 5, a + 4); }
  }
  const blade = k.geometry(new T.BufferGeometry());
  blade.setAttribute('position', new T.Float32BufferAttribute(positions, 3)); blade.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); blade.setIndex(indices); blade.computeVertexNormals();
  const leafMap = k.texture((ctx, size) => {
    ctx.fillStyle = '#e4e8ca'; ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = '#64795666'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(size / 2, 0); ctx.lineTo(size / 2, size); ctx.stroke();
    ctx.lineWidth = .7;
    for (let y = 20; y < size; y += 22) for (const side of [-1, 1]) { ctx.beginPath(); ctx.moveTo(size / 2, y); ctx.quadraticCurveTo(size / 2 + side * 55, y + 15, size / 2 + side * 125, y + 48); ctx.stroke(); }
  });
  const material = k.material('#62764c', .94); material.side = T.DoubleSide; material.map = leafMap;
  const leaves = new T.InstancedMesh(blade, material, patches.length * 7), transform = new T.Object3D();
  patches.forEach(([x, y, z, height], patch) => {
    for (let j = 0; j < 7; j++) {
      const angle = j * 2.399 + patch * .73 + (rand() - .5) * .7;
      transform.position.set(x + Math.cos(angle) * .03, y, z + Math.sin(angle) * .03);
      transform.rotation.set(.12 + rand() * .55, angle, (rand() - .5) * .28);
      const size = height * (.68 + rand() * .42); transform.scale.set(size * (.8 + rand() * .3), size, size); transform.updateMatrix();
      leaves.setMatrixAt(patch * 7 + j, transform.matrix); leaves.setColorAt(patch * 7 + j, new T.Color().setHSL(.23 + rand() * .035, .16 + rand() * .13, .64 + rand() * .24));
    }
  });
  leaves.castShadow = true; leaves.receiveShadow = true; group.add(leaves);
  return group;
}

/** Attached leaf sprays form an uneven crown, with small gaps between woody branches. */
export function Shrubbery(k: Kit, patches: PlantPatch[], seed = 407) {
  const group = new T.Group(); group.name = 'GardenShrubs'; group.userData.decorative = true;
  const rand = random(seed), positions: number[] = [], uv: number[] = [], indices: number[] = [];
  // A rounded, cupped leaf grows from its petiole; it is not a horizontal disk.
  for (let row = 0; row <= 8; row++) {
    const t = row / 8, width = .29 * Math.pow(Math.sin(t * Math.PI), .8);
    for (const side of [-1, 0, 1]) {
      positions.push(side * width + .055 * Math.sin(t * Math.PI), .15 * Math.sin(t * Math.PI) - .13 * t * t - Math.abs(side) * .075 * Math.sin(t * Math.PI), t);
      uv.push((side + 1) / 2, t);
    }
    if (row < 8) { const a = row * 3; indices.push(a, a + 1, a + 3, a + 1, a + 4, a + 3, a + 1, a + 2, a + 4, a + 2, a + 5, a + 4); }
  }
  const geometry = k.geometry(new T.BufferGeometry()); geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3)); geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geometry.setIndex(indices); geometry.computeVertexNormals();
  const material = k.material('#68765a', .94); material.side = T.DoubleSide;
  material.map = k.texture((ctx, size) => {
    const wash = ctx.createLinearGradient(0, 0, size, 0); wash.addColorStop(0, '#bdc6a9'); wash.addColorStop(.5, '#e1e4c9'); wash.addColorStop(1, '#c4cdb0'); ctx.fillStyle = wash; ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = '#72845a50'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(size / 2, 0); ctx.quadraticCurveTo(size * .54, size / 2, size / 2, size); ctx.stroke();
    ctx.lineWidth = .6; ctx.strokeStyle = '#77855a24';
    for (let y = 35; y < size - 20; y += 35) for (const side of [-1, 1]) { ctx.beginPath(); ctx.moveTo(size / 2, y); ctx.quadraticCurveTo(size / 2 + side * 35, y + 13, size / 2 + side * 80, y + 39); ctx.stroke(); }
  });
  const leaves = new T.InstancedMesh(geometry, material, patches.length * 96), transform = new T.Object3D();
  const branches: { from: T.Vector3; to: T.Vector3; radius: number }[] = [];
  const leafAxis = new T.Vector3(0, 0, 1), up = new T.Vector3(0, 1, 0), twist = new T.Quaternion();
  let leafIndex = 0;
  patches.forEach(([x, y, z, size], p) => {
    const base = new T.Vector3(x, y, z);
    for (let shoot = 0; shoot < 4; shoot++) {
      const angle = p * .83 + shoot * 2.399 + rand() * .55;
      const shoulder = base.clone().add(new T.Vector3(Math.cos(angle) * size * .2, size * (.3 + rand() * .09), Math.sin(angle) * size * .15));
      const crown = base.clone().add(new T.Vector3(Math.cos(angle) * size * (.35 + rand() * .1), size * (.54 + rand() * .17), Math.sin(angle) * size * .31));
      branches.push({ from: base, to: shoulder, radius: .009 }, { from: shoulder, to: crown, radius: .006 });
      for (let spray = 0; spray < 3; spray++) {
        const a = angle + (spray - 1) * .7 + (rand() - .5) * .2;
        const start = shoulder.clone().lerp(crown, .35 + spray * .21);
        const tip = start.clone().add(new T.Vector3(Math.cos(a) * size * .31, size * (.07 + rand() * .13), Math.sin(a) * size * .24));
        const middle = start.clone().lerp(tip, .55); middle.y += size * .045;
        branches.push({ from: start, to: middle, radius: .0038 }, { from: middle, to: tip, radius: .0025 });
        for (let leaf = 0; leaf < 8; leaf++) {
          const t = leaf < 6 ? .27 + Math.floor(leaf / 2) * .23 : .94;
          const origin = t < .55 ? start.clone().lerp(middle, t / .55) : middle.clone().lerp(tip, (t - .55) / .45);
          const side = leaf % 2 ? 1 : -1, bearing = a + side * (leaf < 6 ? .82 + rand() * .36 : .22);
          const direction = new T.Vector3(Math.cos(bearing), -.25 + rand() * .47, Math.sin(bearing) * .85).normalize();
          transform.position.copy(origin); transform.quaternion.setFromUnitVectors(leafAxis, direction);
          transform.quaternion.multiply(twist.setFromAxisAngle(leafAxis, (rand() - .5) * 1.15));
          const length = (.13 + rand() * .085) * (.8 + Math.min(size, .85) * .35);
          transform.scale.set(length * (.8 + rand() * .32), length, length); transform.updateMatrix();
          leaves.setMatrixAt(leafIndex, transform.matrix);
          leaves.setColorAt(leafIndex++, new T.Color().setHSL(.22 + rand() * .025, .1 + rand() * .07, .73 + rand() * .18));
        }
      }
    }
  });
  // Fine branch cylinders are instanced as well, so connected foliage remains two draws.
  const twigs = new T.InstancedMesh(k.geometry(new T.CylinderGeometry(1, 1, 1, 5)), k.material('#59614a', .97), branches.length);
  branches.forEach(({ from, to, radius }, index) => {
    const delta = to.clone().sub(from); transform.position.copy(from).add(to).multiplyScalar(.5); transform.quaternion.setFromUnitVectors(up, delta.clone().normalize()); transform.scale.set(radius, delta.length(), radius); transform.updateMatrix(); twigs.setMatrixAt(index, transform.matrix);
  });
  twigs.castShadow = true; twigs.receiveShadow = true; leaves.castShadow = true; leaves.receiveShadow = true; group.add(twigs, leaves);
  return group;
}
