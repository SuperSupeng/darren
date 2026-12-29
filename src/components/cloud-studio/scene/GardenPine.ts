import * as T from 'three';
import { Kit, random } from './kit';
import type { Point } from '../config';

/** A curved branch with a continuous taper; the radius never resets at a joint. */
function taperedBranch(k: Kit, points: Point[], radius: number, tip: number, segments: number) {
  const curve = new T.CatmullRomCurve3(points.map(point => new T.Vector3(...point)));
  const sides = radius > .09 ? 10 : 6;
  const frames = curve.computeFrenetFrames(segments, false);
  const positions: number[] = [], uv: number[] = [], indices: number[] = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments, p = curve.getPointAt(t);
    const width = T.MathUtils.lerp(radius, tip, Math.pow(t, .8));
    for (let j = 0; j <= sides; j++) {
      const angle = j / sides * Math.PI * 2;
      const ripple = 1 + Math.sin(angle * 3 + t * 13) * .06;
      const offset = frames.normals[i].clone().multiplyScalar(Math.cos(angle) * width * ripple)
        .addScaledVector(frames.binormals[i], Math.sin(angle) * width * ripple);
      positions.push(p.x + offset.x, p.y + offset.y, p.z + offset.z);
      uv.push(j / sides, t * curve.getLength() * 1.6);
      if (i < segments && j < sides) {
        const a = i * (sides + 1) + j, b = a + sides + 1;
        indices.push(a, b, a + 1, a + 1, b, b + 1);
      }
    }
  }
  const geometry = k.geometry(new T.BufferGeometry());
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices); geometry.computeVertexNormals();
  return geometry;
}

/** Needles radiate in a three-dimensional tuft, with individually curved tips. */
function needleFan(k: Kit) {
  const positions: number[] = [], uv: number[] = [], indices: number[] = [];
  for (let i = 0; i < 12; i++) {
    const angle = i * 2.399, incline = .2 + (i % 4) * .16;
    const length = .165 + Math.sin(i * 2.71) * .025;
    const dx = Math.sin(angle), dz = Math.cos(angle), half = .008;
    const reach = length * Math.cos(incline), lift = length * Math.sin(incline);
    const start = positions.length / 3;
    positions.push(-dz * half * .45, 0, dx * half * .45, dz * half * .45, 0, -dx * half * .45,
      dx * reach * .5 - dz * half, lift * .7, dz * reach * .5 + dx * half,
      dx * reach * .5 + dz * half, lift * .7 + .003, dz * reach * .5 - dx * half,
      dx * reach, lift, dz * reach);
    uv.push(0, 0, 1, 0, 0, .5, 1, .5, .5, 1);
    indices.push(start, start + 1, start + 2, start + 1, start + 3, start + 2, start + 2, start + 3, start + 4);
  }
  const geometry = k.geometry(new T.BufferGeometry());
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices); geometry.computeVertexNormals();
  return geometry;
}

/** A single garden pine: a low western branch and an open, east-leaning crown. */
export function createGardenPine(k: Kit): T.Group {
  const group = new T.Group(); group.name = 'GardenPine'; group.position.set(-8.4, .08, 8);
  const rand = random(73241), wood = new T.Group(); group.add(wood);
  const barkMap = k.texture((ctx, size) => {
    ctx.fillStyle = '#817967'; ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 230; i++) {
      const x = rand() * size, y = rand() * size, length = 8 + rand() * 40;
      ctx.strokeStyle = i % 3 ? '#433d3290' : '#c4b79b80';
      ctx.lineWidth = .8 + rand() * 2.6; ctx.beginPath(); ctx.moveTo(x, y);
      ctx.bezierCurveTo(x - 3, y + length * .3, x + 4, y + length * .7, x + 1, y + length); ctx.stroke();
    }
  }, 256);
  barkMap.wrapS = barkMap.wrapT = T.RepeatWrapping;
  const bark = k.material('#746c58', .95); bark.map = barkMap; bark.bumpMap = barkMap; bark.bumpScale = .012;
  const branch = (points: Point[], radius: number, tip: number, segments = 15) =>
    k.mesh(wood, taperedBranch(k, points, radius, tip, segments), bark, [0, 0, 0]);

  // The stem changes direction twice, retaining the weight of a mature pine.
  branch([[0, 0, 0], [.08, .48, .02], [.35, 1.15, -.03], [.22, 1.9, -.1], [.65, 2.65, -.22], [.95, 3.35, -.36], [.86, 3.94, -.25]], .23, .026, 30);
  for (const [x, z, width] of [[-.73, .33, .12], [.59, .36, .095], [-.25, -.64, .11], [.49, -.38, .075]])
    branch([[.035, .31, .015], [x * .36, .095, z * .36], [x * .77, -.008, z * .77], [x, -.055, z]], width, .008, 9);

  type Crown = { at: Point; reach: Point; size: Point; branch: Point[]; radius: number };
  const crowns: Crown[] = [
    { at: [-1.46, 2.05, .45], reach: [-.24, .06, .08], size: [.78, .13, .51], branch: [[.32, 1.25, -.03], [-.3, 1.6, .12], [-1.05, 1.68, .34], [-1.46, 1.98, .45]], radius: .085 },
    { at: [-.8, 2.9, .12], reach: [-.22, .08, -.03], size: [.52, .17, .38], branch: [[.23, 1.9, -.1], [-.08, 2.45, -.18], [-.55, 2.59, -.06], [-.8, 2.83, .12]], radius: .066 },
    { at: [.3, 2.45, .82], reach: [.17, .08, .21], size: [.62, .16, .43], branch: [[.25, 1.73, -.08], [.27, 2.04, .35], [.09, 2.24, .64], [.3, 2.38, .82]], radius: .06 },
    { at: [1.88, 2.97, .2], reach: [.2, .07, .09], size: [.82, .16, .51], branch: [[.5, 2.4, -.17], [.98, 2.61, .05], [1.61, 2.62, .13], [1.88, 2.9, .2]], radius: .066 },
    { at: [1.57, 3.58, -.69], reach: [.18, .07, -.1], size: [.58, .17, .42], branch: [[.73, 2.85, -.25], [1.06, 3.16, -.42], [1.43, 3.25, -.53], [1.57, 3.51, -.69]], radius: .05 },
    { at: [.12, 3.55, -.63], reach: [-.12, .05, -.12], size: [.43, .16, .33], branch: [[.74, 2.93, -.29], [.5, 3.2, -.49], [.12, 3.48, -.63]], radius: .047 },
    { at: [.81, 4.02, -.24], reach: [.13, .05, -.04], size: [.64, .18, .46], branch: [[.94, 3.4, -.35], [.73, 3.7, -.34], [.81, 3.95, -.24]], radius: .035 },
  ];

  for (const crown of crowns) {
    branch(crown.branch, crown.radius, .009, 18);
    const end = crown.branch[crown.branch.length - 1];
    // Radiating woody twigs support each airy, uneven patch of needles.
    for (let j = 0; j < 7; j++) {
      const a = j / 7 * Math.PI * 2 + .3;
      const x = crown.at[0] + Math.cos(a) * crown.size[0] * .72;
      const z = crown.at[2] + Math.sin(a) * crown.size[2] * .72;
      const y = crown.at[1] - .06 + rand() * .08;
      branch([end, [(end[0] + x) * .5, y - .13, (end[2] + z) * .5], [x, y, z]], .011, .0025, 6);
      if (j % 2 === 0) {
        const split: Point = [(end[0] + x) * .48, y - .11, (end[2] + z) * .48];
        branch([split, [x - Math.sin(a) * .12, y + .03, z + Math.cos(a) * .12],
          [x - Math.sin(a) * .16, y + .1, z + Math.cos(a) * .16]], .005, .0015, 4);
      }
    }
  }
  k.batch(wood);

  // The pine's soil is shallow and partly masked by its roots, never a raised planter.
  const earth = k.material('#716b52', .99), stone = k.material('#7e8575', .97);
  earth.bumpMap = k.palette.stone.bumpMap; earth.bumpScale = .008;
  const bed = new T.Shape();
  for (let i = 0; i <= 32; i++) {
    const a = i / 32 * Math.PI * 2, radius = 1 + .1 * Math.sin(a * 3) + .07 * Math.cos(a * 5);
    const x = Math.cos(a) * radius * .85, z = Math.sin(a) * radius * .65;
    if (i === 0) bed.moveTo(x, -z); else bed.lineTo(x, -z);
  }
  const bedGeometry = k.geometry(new T.ShapeGeometry(bed)); bedGeometry.rotateX(-Math.PI / 2);
  const soil = k.mesh(group, bedGeometry, earth, [0, -.025, 0]); soil.name = 'PineRootSoil';
  const floor = new T.Group(); floor.name = 'PineRootStones'; group.add(floor);
  const chip = k.geometry(new T.IcosahedronGeometry(1, 0));
  for (const [x, z, width, depth] of [[-.56, -.32, .25, .16], [-.73, -.16, .16, .12], [.42, .47, .18, .12]]) {
    const rock = k.mesh(floor, chip, stone, [x, .005, z], [width, .085, depth]); rock.rotation.set(.15, x * 3, -.12);
  }
  // Scattered needles overlap around the buttress, leaving the trunk-side soil legible.
  const litter = k.material('#8b7952', .98);
  const fragment = k.geometry(new T.PlaneGeometry(.008, .12));
  for (let i = 0; i < 28; i++) {
    const a = rand() * Math.PI * 2, r = .24 + rand() * .47;
    const needle = k.mesh(floor, fragment, litter, [Math.cos(a) * r, -.021, Math.sin(a) * r * .74]);
    needle.rotation.set(-Math.PI / 2, 0, rand() * Math.PI); needle.castShadow = false;
  }
  k.batch(floor);

  const needle = needleFan(k), transform = new T.Object3D(), color = new T.Color();
  const materials = ['#58634d', '#647055'].map(tint => {
    const material = k.material(tint, .91); material.side = T.DoubleSide; return material;
  });
  for (let shade = 0; shade < 2; shade++) {
    const leaves = new T.InstancedMesh(needle, materials[shade], 280);
    for (let i = 0; i < 280; i++) {
      const crown = crowns[[0, 0, 1, 2, 3, 3, 4, 5, 6, 6][i % 10]], angle = rand() * Math.PI * 2;
      const radius = Math.sqrt(rand()), scallop = .85 + Math.sin(angle * 5 + i % 3) * .15;
      transform.position.set(
        crown.at[0] + Math.cos(angle) * radius * crown.size[0] * scallop + crown.reach[0] * radius,
        crown.at[1] + (1 - radius) * .12 + Math.sin(angle * 2) * .065 + (rand() - .5) * crown.size[1] * 1.6,
        crown.at[2] + Math.sin(angle) * radius * crown.size[2] * scallop + crown.reach[2] * radius,
      );
      transform.rotation.set((rand() - .5) * 1.3, angle + rand() * 1.5, (rand() - .5) * 1.15);
      const scale = .72 + rand() * .6; transform.scale.set(scale, scale, scale); transform.updateMatrix();
      leaves.setMatrixAt(i, transform.matrix);
      leaves.setColorAt(i, color.setHSL(.21 + rand() * .02, .08 + rand() * .07, .78 + rand() * .13));
    }
    leaves.name = `PineNeedles${shade}`; leaves.castShadow = leaves.receiveShadow = true;
    leaves.instanceMatrix.needsUpdate = true; leaves.computeBoundingBox(); leaves.computeBoundingSphere(); group.add(leaves);
  }
  return group;
}
