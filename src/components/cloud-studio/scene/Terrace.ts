import * as T from 'three';
import { Kit, chair, random } from './kit';
import type { Point } from '../config';
import { Shrubbery } from './Planting';
import { TeaService } from './TeaService';

export function Terrace(k: Kit) {
  const group = new T.Group(); group.name = 'Terrace'; group.userData.zone = 'terrace';
  const m = k.palette;
  const tree = new T.Group(); tree.name = 'TeaGardenTree'; tree.position.set(6.4, .13, -1.3); tree.scale.setScalar(1.08); group.add(tree);
  // A low, overlapping root-side patch connects the trunk to the garden floor.
  tree.add(Shrubbery(k,[[-.44,-.1,-.31,.43],[.49,-.1,.05,.34]],721));
  const rand = random(116), wood = new T.Group(), canopy = new T.Group(); tree.add(wood, canopy);
  const bark = k.material('#716b5d', .94);
  bark.map = k.texture((ctx, size) => {
    ctx.fillStyle = '#b6ae99'; ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 210; i++) {
      const x = rand() * size, y = rand() * size, length = 5 + rand() * 33;
      ctx.strokeStyle = i % 3 ? '#6b645677' : '#e7dcc099'; ctx.lineWidth = .6 + rand() * 1.5;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + rand() * 4 - 2, y + length * .6, x + 1, y + length); ctx.stroke();
    }
  });
  bark.map.wrapS = bark.map.wrapT = T.RepeatWrapping; bark.bumpMap = bark.map; bark.bumpScale = .009;
  const bough = (points: Point[], radius: number, tip: number, segments = 14, root = false) => {
    const curve = new T.CatmullRomCurve3(points.map(point => new T.Vector3(...point)));
    const sides = root ? 12 : radius > .08 ? 9 : 5;
    const geometry = k.geometry(new T.TubeGeometry(curve, segments, radius, sides, false));
    const position = geometry.getAttribute('position'), uv = geometry.getAttribute('uv');
    for (let row = 0; row <= segments; row++) {
      const t = row / segments, center = curve.getPointAt(t);
      const taper = root ? (tip + (radius - tip) * Math.pow(1 - t, 1.45)) / radius : T.MathUtils.lerp(1, tip / radius, Math.pow(t, .83));
      for (let side = 0; side <= sides; side++) {
        const i = row * (sides + 1) + side;
        position.setXYZ(i, center.x + (position.getX(i) - center.x) * taper,
          center.y + (position.getY(i) - center.y) * taper, center.z + (position.getZ(i) - center.z) * taper);
        uv.setXY(i, side / sides, t * curve.getLength() * 1.5);
      }
    }
    geometry.computeVertexNormals(); return k.mesh(wood, geometry, bark, [0, 0, 0]);
  };
  // The trunk forks below its middle; three differently directed boughs carry the crown.
  bough([[0, -.07, 0], [-.09, .55, .04], [.06, 1.25, -.03], [.02, 1.91, -.02]], .215, .074, 22);
  // Rounded roots leave the collar low, then lose both radius and height inside the soil.
  for (const [x, z, thickness] of [[-.68, -.22, .118], [.43, -.39, .095], [.19, .58, .126], [-.38, .39, .088]])
    bough([[.005, .155, 0], [x * .24, .035, z * .25], [x * .58, -.052, z * .62], [x * .84, -.155, z * .87], [x, -.225, z]], thickness, .014, 14, true);
  const crowns: { center: Point; radius: Point; branch: Point[]; width: number; forks: number; leaves: number }[] = [
    { center: [-.18, 3.22, -.07], radius: [.82, .78, .72], branch: [[.025, 1.64, -.02], [-.19, 2.27, .055], [-.22, 3.03, -.1], [-.08, 3.69, .02]], width: .104, forks: 10, leaves: 560 },
    { center: [-.44, 2.22, .87], radius: [.68, .53, .61], branch: [[.045, 1.13, -.015], [-.18, 1.5, .25], [-.37, 1.87, .69], [-.58, 2.25, 1.05]], width: .098, forks: 7, leaves: 420 },
    { center: [.43, 2.86, -.62], radius: [.62, .61, .5], branch: [[.035, 1.65, -.02], [.2, 2.06, -.24], [.36, 2.63, -.53], [.55, 3.18, -.74]], width: .082, forks: 6, leaves: 300 },
  ];
  type Shoot = { start: T.Vector3; end: T.Vector3; axis: T.Vector3; normal: T.Vector3; binormal: T.Vector3; fullness: number };
  const leafTargets: Shoot[] = [], vertical = new T.Vector3(0, 1, 0);
  for (let c = 0; c < crowns.length; c++) {
    const crown = crowns[c]; bough(crown.branch, crown.width, .012, 19);
    const branch = new T.CatmullRomCurve3(crown.branch.map(point => new T.Vector3(...point))), shoots: Shoot[] = [];
    for (let j = 0; j < crown.forks; j++) {
      const angle = j * 2.399 + c * 1.17, reach = .7 + rand() * .27;
      const elevation = .95 - 1.9 * ((j * .618 + c * .173) % 1), radial = Math.sqrt(1 - elevation * elevation);
      const origin = branch.getPoint(.27 + j / crown.forks * .58);
      const end = new T.Vector3(crown.center[0] + Math.cos(angle) * crown.radius[0] * reach * radial,
        crown.center[1] + elevation * crown.radius[1],
        crown.center[2] + Math.sin(angle) * crown.radius[2] * reach * radial);
      const bend = origin.clone().lerp(end, .52); bend.y += elevation < 0 ? -.025 : .065;
      const forkPoints: Point[] = [origin.toArray() as Point, bend.toArray() as Point, end.toArray() as Point];
      bough(forkPoints, c === 0 ? .032 : .027, .005, 10);
      const fork = new T.CatmullRomCurve3(forkPoints.map(point => new T.Vector3(...point)));
      const forkAxis = end.clone().sub(origin).normalize(), across = new T.Vector3().crossVectors(forkAxis, vertical).normalize();
      const around = new T.Vector3().crossVectors(forkAxis, across).normalize();
      for (let twig = 0; twig < 3; twig++) {
        const start = fork.getPoint(.32 + twig * .27), azimuth = twig * 2.399 + j * .79 + c;
        const spread = (c === 0 ? .22 : .18) + rand() * .07;
        // Secondary twigs surround the bough in all planes instead of lying on horizontal fans.
        const tip = start.clone().lerp(end, .66).addScaledVector(across, Math.cos(azimuth) * spread)
          .addScaledVector(around, Math.sin(azimuth) * spread);
        const elbow = start.clone().lerp(tip, .48); elbow.y += .025;
        bough([start.toArray() as Point, elbow.toArray() as Point, tip.toArray() as Point], .009, .0015, 6);
        const axis = tip.clone().sub(elbow).normalize(), normal = new T.Vector3().crossVectors(axis, vertical).normalize();
        const binormal = new T.Vector3().crossVectors(axis, normal).normalize();
        shoots.push({ start: elbow, end: tip, axis, normal, binormal, fullness: c === 0 ? 1 : c === 1 ? .95 : .9 });
      }
    }
    for (let i = 0; i < crown.leaves; i++) leafTargets.push(shoots[(i * 11 + c) % shoots.length]);
  }
  // Only timber is merged; the two instanced leaf meshes remain intact.
  k.batch(wood);

  // A shallow rib catches light without turning each leaf into a crumpled facet.
  const leafGeometry=k.geometry(new T.BufferGeometry());
  const leafPositions: number[] = [], leafUV: number[] = [], leafIndices: number[] = [];
  for (let row = 0; row <= 6; row++) {
    const t = row / 6, width = Math.pow(Math.sin(t * Math.PI), .68) * .55, bend = Math.sin(t * Math.PI) * .06;
    leafPositions.push(-width, bend - width * .08, t * 1.8 - .9, 0, bend + .025, t * 1.8 - .9, width, bend - width * .08, t * 1.8 - .9);
    leafUV.push(0, t, .5, t, 1, t);
    if (row < 6) for (let side = 0; side < 2; side++) {
      const a = row * 3 + side, b = a + 3; leafIndices.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  leafGeometry.setAttribute('position',new T.Float32BufferAttribute(leafPositions,3));leafGeometry.setAttribute('uv',new T.Float32BufferAttribute(leafUV,2));leafGeometry.setIndex(leafIndices);leafGeometry.computeVertexNormals();
  const leafMap=k.texture((ctx,s)=>{
    const gradient=ctx.createLinearGradient(0,0,s,0);gradient.addColorStop(0,'#c7cfb2');gradient.addColorStop(.5,'#e3e5cf');gradient.addColorStop(1,'#cbd4b6');ctx.fillStyle=gradient;ctx.fillRect(0,0,s,s);
    ctx.strokeStyle='#71805a44';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(s/2,0);ctx.lineTo(s/2,s);ctx.stroke();
    for(let y=20;y<s;y+=22)for(const sign of [-1,1]){ctx.beginPath();ctx.moveTo(s/2,y);ctx.quadraticCurveTo(s/2+sign*40,y+10,s/2+sign*100,y+40);ctx.stroke();}
  });
  const leafMaterials=['#62765a','#6c7d60'].map(color=>{const material=k.material(color,.9,0,'#293721',.04);material.side=T.DoubleSide;material.map=leafMap;return material;});
  // Leaf bases sit on the twigs; blades alternate around them, with upright and pendant growth.
  const leafAxis = new T.Vector3(0, 0, 1), direction = new T.Vector3(), twist = new T.Quaternion();
  for (let shade = 0; shade < 2; shade++) {
    const foliage = new T.InstancedMesh(leafGeometry, leafMaterials[shade], 640);
    const transform = new T.Object3D();
    for (let i = 0; i < 640; i++) {
      const along = rand(), spread = rand(), height = rand(), scale = rand(), stretch = rand();
      const pitch = rand(), bearing = rand(), roll = rand(), hue = rand(), saturation = rand(), lightness = rand();
      const shoot = leafTargets[i * 2 + shade], t = .12 + along * .83;
      const size = (.095 + scale * .05) * shoot.fullness;
      transform.scale.set(size * 1.12, size, size * (.95 + stretch * .1));
      const azimuth = i * 2.399 + shade * 1.31 + spread * .7;
      direction.copy(shoot.normal).multiplyScalar(Math.cos(azimuth)).addScaledVector(shoot.binormal, Math.sin(azimuth))
        .addScaledVector(shoot.axis, .2 + (bearing - .5) * .55);
      const posture = (i + shade * 3) % 7;
      direction.y += posture < 2 ? -.55 - pitch * .65 : posture < 4 ? .42 + pitch * .62 : (pitch - .5) * .5;
      direction.normalize();
      transform.position.lerpVectors(shoot.start, shoot.end, t).addScaledVector(direction, size * .9);
      transform.position.addScaledVector(shoot.axis, (height - .5) * .025);
      transform.quaternion.setFromUnitVectors(leafAxis, direction);
      transform.quaternion.multiply(twist.setFromAxisAngle(leafAxis, (roll - .5) * 2.3));
      transform.updateMatrix(); foliage.setMatrixAt(i, transform.matrix);
      foliage.setColorAt(i, new T.Color().setHSL(.22 + hue * .015, .06 + saturation * .06, .8 + lightness * .12));
    }
    foliage.name = `TeaTreeCrown${shade}`; foliage.castShadow = true; foliage.receiveShadow = true; foliage.computeBoundingBox(); foliage.computeBoundingSphere(); canopy.add(foliage);
  }
  const furniture = new T.Group(); group.add(furniture);
  // A shallow soil shoulder joins the existing root flare, stone feet and herb pockets.
  const soil = k.material('#ffffff', .99); soil.vertexColors = true; soil.bumpMap = m.stone.bumpMap; soil.bumpScale = .009;
  const soilPositions: number[] = [], soilColors: number[] = [], soilUv: number[] = [], soilIndices: number[] = [];
  const earth = new T.Color('#72634b'), moss = new T.Color('#5c7352'), edgeEarth = new T.Color('#aaa996'), tint = new T.Color();
  const rings = 12, segments = 64, soilBase = .0185;
  // Lobes reach under the four stones; the front indentation retains bare ground between them.
  const outline = new T.CatmullRomCurve3([
    [-.99, -.28], [-.81, -.59], [-.35, -.81], [.27, -.79], [.68, -.62], [.86, -.23],
    [.7, .12], [.73, .56], [.35, .71], [-.07, .54], [-.47, .71], [-.83, .44], [-.78, .05],
  ].map(([x, z]) => new T.Vector3(x, 0, z)), true, 'centripetal').getSpacedPoints(segments).slice(0, -1);
  const edgeDistance = (x: number, z: number) => {
    let distance = Infinity, inside = false;
    for (let i = 0; i < segments; i++) {
      const a = outline[i], b = outline[(i + 1) % segments], dx = b.x - a.x, dz = b.z - a.z;
      const t = T.MathUtils.clamp(((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz), 0, 1);
      distance = Math.min(distance, Math.hypot(x - a.x - dx * t, z - a.z - dz * t));
      if ((a.z > z) !== (b.z > z) && x < a.x + (z - a.z) * dx / dz) inside = !inside;
    }
    return inside ? distance : 0;
  };
  const soilAt = (x: number, z: number) => {
    const shoulder = .12 * Math.exp(-x * x / .25 - z * z / .28)
      + .038 * Math.exp(-((x + .48) ** 2) / .14 - (z + .25) ** 2 / .11)
      + .035 * Math.exp(-((x - .45) ** 2) / .15 - (z + .35) ** 2 / .16)
      + .022 * Math.exp(-((x - .28) ** 2) / .12 - (z - .42) ** 2 / .16);
    return soilBase + shoulder * T.MathUtils.smoothstep(edgeDistance(x, z), 0, .16);
  };
  const soilVertex = (x: number, z: number) => {
    soilPositions.push(6.4 + x, soilAt(x, z), -1.3 + z); soilUv.push((x + 1.2) / 2.4, (z + 1) / 2);
    const mossPatch = .8 * Math.exp(-((x + .47) ** 2) / .25 - (z + .3) ** 2 / .12)
      + .7 * Math.exp(-((x - .44) ** 2) / .18 - (z + .18) ** 2 / .22);
    const stoneFoot = Math.max(...[[-.68, -.23], [-.48, -.43], [.54, -.54], [.42, .53]].map(([sx, sz]) => Math.exp(-((x - sx) ** 2 + (z - sz) ** 2) / .045)));
    tint.copy(earth).lerp(moss, Math.min(.86, mossPatch)).multiplyScalar(1 - stoneFoot * .1);
    // Only the final narrow margin fades into the pale floor, leaving exposed earth legible.
    tint.lerp(edgeEarth, 1 - T.MathUtils.smoothstep(edgeDistance(x, z), 0, .11)); soilColors.push(tint.r, tint.g, tint.b);
  };
  soilVertex(0, 0);
  for (let ring = 1; ring <= rings; ring++) for (let i = 0; i < segments; i++) {
    const r = ring / rings; soilVertex(outline[i].x * r, outline[i].z * r);
    const q = 1 + (ring - 1) * segments + i, next = (i + 1) % segments;
    const qNext = 1 + (ring - 1) * segments + next;
    // X/Z outline order is counterclockwise: these indices face +Y with FrontSide material.
    if (ring === 1) soilIndices.push(0, qNext, q);
    else {
      const p = q - segments, pNext = qNext - segments;
      soilIndices.push(p, pNext, q, pNext, qNext, q);
    }
  }
  const soilGeometry = k.geometry(new T.BufferGeometry()); soilGeometry.setAttribute('position', new T.Float32BufferAttribute(soilPositions, 3)); soilGeometry.setAttribute('color', new T.Float32BufferAttribute(soilColors, 3)); soilGeometry.setAttribute('uv', new T.Float32BufferAttribute(soilUv, 2)); soilGeometry.setIndex(soilIndices); soilGeometry.computeVertexNormals();
  const soilMesh = k.mesh(group, soilGeometry, soil, [0, 0, 0]); soilMesh.name = 'TreeRootSoil'; soilMesh.castShadow = false;
  // Half-buried angular stones gather on the wall side, leaving the root flare open.
  const rootStone = k.geometry(new T.IcosahedronGeometry(1, 1)), stone = k.material('#858b87', .97);
  for (const [x, z, sx, sy, sz, angle] of [[5.72, -1.53, .34, .12, .23, .3], [5.92, -1.73, .21, .095, .25, -.6], [6.94, -1.84, .23, .1, .17, .9], [6.82, -.77, .13, .065, .16, -.8]]) {
    const rock = k.mesh(furniture, rootStone, stone, [x, .092, z], [sx, sy, sz]); rock.rotation.set(.1, angle, -.08);
  }
  const fallenMaterial = k.material('#88774f', .98); fallenMaterial.map = leafMap; fallenMaterial.side = T.DoubleSide;
  const fallen = new T.InstancedMesh(leafGeometry, fallenMaterial, 30), leafAt = new T.Object3D();
  for (let i = 0; i < 30; i++) {
    const a = rand() * Math.PI * 2, r = .08 + rand() * (i < 22 ? .28 : .15);
    const patch = i < 14 ? [-.45, -.25] : i < 22 ? [.38, -.35] : [-.64, .37];
    const x = patch[0] + Math.cos(a) * r, z = patch[1] + Math.sin(a) * r;
    leafAt.position.set(6.4 + x, soilAt(x, z) + .004, -1.3 + z);
    leafAt.rotation.set((rand() - .5) * .14, rand() * Math.PI * 2, (rand() - .5) * .14); leafAt.scale.setScalar(.05 + rand() * .025); leafAt.updateMatrix(); fallen.setMatrixAt(i, leafAt.matrix);
  }
  fallen.name = 'TreeLeafLitter'; fallen.receiveShadow = true; group.add(fallen);
  // Two offset herb patches connect the exposed roots to the stone shoulder.
  const understory = new T.InstancedMesh(leafGeometry, leafMaterials[0], 32);
  for (let i = 0; i < 32; i++) {
    const patch = i < 21 ? [5.94, -1.6] : [6.83, -1.76], angle = i * 2.399, reach = .05 + rand() * .14;
    const x = patch[0] + Math.cos(angle) * reach, z = patch[1] + Math.sin(angle) * reach;
    leafAt.position.set(x, soilAt(x - 6.4, z + 1.3) + .06 + rand() * .035, z);
    leafAt.rotation.set(-.5 + rand() * .85, angle, -.2 + rand() * .4);
    const size = .075 + rand() * .065; leafAt.scale.set(size * 1.35, size, size); leafAt.updateMatrix(); understory.setMatrixAt(i, leafAt.matrix);
  }
  understory.name = 'TreeRootHerbs'; understory.castShadow = understory.receiveShadow = true; group.add(understory);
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
      canopy.rotation.z = Math.sin(time * .55) * .012;
      return service.update(time, dt, immediate);
    },
  };
}
