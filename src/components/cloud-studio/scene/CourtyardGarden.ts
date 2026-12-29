import * as T from 'three';
import { mergeVertices, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { Kit, random } from './kit';
import { Planting, Shrubbery, type PlantPatch } from './Planting';
import { Bamboo } from './SongGarden';
import { gardenRock } from './GardenRocks';
import { createGardenWater, WATER_LEVEL } from './GardenWater';
import { pondOutline, POND_BOTTOM_LEVEL } from './gardenPlan';
import type { Point } from '../config';

type PlanPoint = [number, number];

/** Smooth ground contours use world x/z coordinates, with no billboard scenery. */
function contour(points: PlanPoint[], center: PlanPoint = [0, 0], scale = 1, samples = 80) {
  const curve = new T.CatmullRomCurve3(points.map(([x, z]) => new T.Vector3(x, 0, z)), true, 'centripetal');
  return curve.getPoints(samples).map(p => new T.Vector2(center[0] + (p.x - center[0]) * scale, -(center[1] + (p.z - center[1]) * scale)));
}

const GROUND_LEVEL = .017;
const SOIL_PLOT = [-3.65, 3.65, -.76, 5.84] as const;
const SOIL_RISES = [
  [-2.58, 4.66, .85, .66, .104],
  [1.9, 1.12, 1.02, .8, .082],
  [3.05, 3.23, .66, 1.1, .068],
] as const;
const soilInfluence = (x: number, z: number, cx: number, cz: number, rx: number, rz: number) => Math.exp(-(((x - cx) / rx) ** 2 + ((z - cz) / rz) ** 2));

/** One continuous soil surface supports the rocks, plants and cut-bank crest. */
function gardenSoilHeight(x: number, z: number) {
  const edge = Math.min(x - SOIL_PLOT[0], SOIL_PLOT[1] - x, z - SOIL_PLOT[2], SOIL_PLOT[3] - z);
  const falloff = T.MathUtils.smoothstep(edge, 0, .62);
  return GROUND_LEVEL + falloff * SOIL_RISES.reduce((rise, [cx, cz, rx, rz, height]) => rise + soilInfluence(x, z, cx, cz, rx, rz) * height, 0);
}

function gardenSoilColor(x: number, z: number, color: T.Color) {
  const moss = Math.max(soilInfluence(x, z, -2.82, 4.43, .72, 1.15), soilInfluence(x, z, -2.17, 5.15, .68, .48), soilInfluence(x, z, 2.55, 1.07, .83, 1.02), soilInfluence(x, z, -2.85, 1.05, .6, .95), soilInfluence(x, z, 2.96, 3.42, .67, 1.08), soilInfluence(x, z, 1.69, 1.93, .7, .48));
  const root = Math.max(soilInfluence(x, z, -2.27, 4.6, .78, .62), soilInfluence(x, z, 1.76, .88, .72, .64), soilInfluence(x, z, 2.81, 3.23, .42, .47));
  return color.lerp(new T.Color('#52694d'), moss * .8).lerp(new T.Color('#65665a'), root * .62);
}

const soilTexture = (x: number, z: number) => .5 + .25 * Math.sin(x * 3.1 + Math.sin(z * 2.7)) + .25 * Math.cos(z * 3.9 - x * 1.3);
const gardenSurfaceColor = (x: number, z: number) => gardenSoilColor(x, z, new T.Color('#8b8d74').lerp(new T.Color('#858876'), .62 + soilTexture(x, z) * .38));


function withinContour(x: number, y: number, outline: T.Vector2[]) {
  let inside = false;
  for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
    const a = outline[i], b = outline[j];
    if ((a.y > y) !== (b.y > y) && x < (b.x - a.x) * (y - a.y) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
}

/** Earcut respects concave shorelines; subdividing its triangles adds a gentle slope without side walls. */
function groundShape(k: Kit, outline: T.Vector2[], tint: T.Color, lift: number, stripWidth = Infinity, holes: T.Vector2[][] = [], dryColor = '#aaa996', continuous = false) {
  const shape = new T.Shape(outline); holes.forEach(hole => shape.holes.push(new T.Path(hole)));
  const base = new T.ShapeGeometry(shape);
  const source = base.getAttribute('position'), index = base.getIndex()!;
  const bounds = new T.Box2().setFromPoints(outline), size = bounds.getSize(new T.Vector2());
  const dry = new T.Color(dryColor), earth = new T.Color('#8b8d74');
  const subdivision = Math.min(size.x, size.y) < .75 ? 1 : 2;
  const edgeFade = T.MathUtils.clamp(Math.min(size.x, size.y, stripWidth) * .22, .045, .15);
  const edges = outline.slice(0, -1).map((point, i) => {
    const next = outline[i + 1], dx = next.x - point.x, dy = next.y - point.y;
    return { x: point.x, y: point.y, dx, dy, length2: Math.max(1e-12, dx * dx + dy * dy) };
  });
  const sample = (x: number, z: number) => {
    const y = -z;
    let distance2 = Infinity, inside = false;
    for (const edge of edges) {
      const t = T.MathUtils.clamp(((x - edge.x) * edge.dx + (y - edge.y) * edge.dy) / edge.length2, 0, 1);
      const dx = x - edge.x - edge.dx * t, dy = y - edge.y - edge.dy * t;
      distance2 = Math.min(distance2, dx * dx + dy * dy);
      if ((edge.y > y) !== (edge.y + edge.dy > y) && x < edge.x + (y - edge.y) * edge.dx / edge.dy) inside = !inside;
    }
    const distance = Math.sqrt(distance2);
    const fadeWidth = edgeFade * (.92 + .08 * Math.sin(x * 2.9 + z * 1.7));
    const fade = T.MathUtils.smoothstep(distance, 0, fadeWidth);
    const texture = soilTexture(x, z);
    const heightFade = T.MathUtils.smoothstep(distance, 0, Math.max(.22, edgeFade * 2.3));
    inside &&= !holes.some(hole => withinContour(x, y, hole));
    return { inside, height: continuous ? gardenSoilHeight(x, z) : GROUND_LEVEL + lift * heightFade * (.8 + .2 * texture), fade, texture };
  };
  const positions: number[] = [], colors: number[] = [], uv: number[] = [];
  const add = (p: T.Vector2) => {
    const { height: sampledHeight, fade, texture } = sample(p.x, -p.y);
    let height = sampledHeight;
    const interior = continuous ? gardenSurfaceColor(p.x, -p.y) : earth.clone().lerp(tint, .62 + texture * .38);
    // Midpoints on a hole edge follow the bank's straight segment exactly.
    // Interior subdivisions may curve, but cannot create a hairline at the cut.
    if (continuous) for (const hole of holes) for (let i = 0; i < hole.length - 1; i++) {
      const a = hole[i], b = hole[i + 1], dx = b.x - a.x, dy = b.y - a.y, length2 = dx * dx + dy * dy;
      const t = T.MathUtils.clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / Math.max(length2, 1e-12), 0, 1);
      if ((p.x - a.x - dx * t) ** 2 + (p.y - a.y - dy * t) ** 2 < 1e-12) {
        height = T.MathUtils.lerp(gardenSoilHeight(a.x, -a.y), gardenSoilHeight(b.x, -b.y), t);
        interior.copy(gardenSurfaceColor(a.x, -a.y)).lerp(gardenSurfaceColor(b.x, -b.y), t);
      }
    }
    const color = dry.clone().lerp(interior, fade);
    positions.push(p.x, height, -p.y); colors.push(color.r, color.g, color.b);
    uv.push((p.x - bounds.min.x) / size.x, (p.y - bounds.min.y) / size.y);
  };
  const subdivide = (a: T.Vector2, b: T.Vector2, c: T.Vector2, remaining: number) => {
    if (!remaining) { add(a); add(b); add(c); return; }
    const ab = a.clone().add(b).multiplyScalar(.5), bc = b.clone().add(c).multiplyScalar(.5), ca = c.clone().add(a).multiplyScalar(.5);
    subdivide(a, ab, ca, remaining - 1); subdivide(ab, b, bc, remaining - 1);
    subdivide(ca, bc, c, remaining - 1); subdivide(ab, bc, ca, remaining - 1);
  };
  const refineSurface = (a: T.Vector2, b: T.Vector2, c: T.Vector2, depth = 0) => {
    const ab = a.distanceToSquared(b), bc = b.distanceToSquared(c), ca = c.distanceToSquared(a), longest = Math.max(ab, bc, ca);
    if (longest <= .3 ** 2 || depth >= 14) { add(a); add(b); add(c); return; }
    // Longest-edge bisection resolves the low banks without uniformly multiplying skinny shore triangles.
    if (longest === ab) { const mid = a.clone().add(b).multiplyScalar(.5); refineSurface(a, mid, c, depth + 1); refineSurface(mid, b, c, depth + 1); }
    else if (longest === bc) { const mid = b.clone().add(c).multiplyScalar(.5); refineSurface(a, b, mid, depth + 1); refineSurface(a, mid, c, depth + 1); }
    else { const mid = c.clone().add(a).multiplyScalar(.5); refineSurface(a, b, mid, depth + 1); refineSurface(mid, b, c, depth + 1); }
  };
  for (let i = 0; i < index.count; i += 3) {
    const points = [0, 1, 2].map(offset => new T.Vector2(source.getX(index.getX(i + offset)), source.getY(index.getX(i + offset))));
    if (continuous) refineSurface(points[0], points[1], points[2]); else subdivide(points[0], points[1], points[2], subdivision);
  }
  base.dispose();
  const raw = new T.BufferGeometry(); raw.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  raw.setAttribute('color', new T.Float32BufferAttribute(colors, 3)); raw.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  const geometry = k.geometry(mergeVertices(raw)); raw.dispose(); geometry.computeVertexNormals();
  geometry.userData.gardenTerrain = { outline: outline.map(p => p.toArray()), holes:holes.map(hole=>hole.map(p=>p.toArray())), ground: GROUND_LEVEL, lift, edgeFade, triangles: positions.length / 9, continuous, rises: continuous ? SOIL_RISES : [] };
  return { geometry, sample };
}

/** Earth falls continuously to the unchanged waterline; stone survives only under composed outcrops. */
function pondBank(k: Kit, parent: T.Group, outline: T.Vector2[], soilMaterial: T.MeshStandardMaterial) {
  const count = outline.length - 1;
  let signedArea = 0;
  for (let i = 0; i < count; i++) signedArea += outline[i].x * outline[i + 1].y - outline[i + 1].x * outline[i].y;
  const rings: T.Vector2[][] = [[], [], [], [], []];
  // These five plan rings are the shared cut, intermediate shore, waterline and basin.
  // Keep their XY coordinates intact while refining only the dry bank's section.
  for (let i = 0; i <= count; i++) {
    const n = i % count, p = outline[n], previous = outline[(n + count - 1) % count], next = outline[(n + 1) % count];
    const tangent = next.clone().sub(previous).normalize();
    const inward = signedArea > 0 ? new T.Vector2(-tangent.y, tangent.x) : new T.Vector2(tangent.y, -tangent.x);
    const width = Math.max(.015, .045 + .025 * Math.sin(n * .19 + .8) + .018 * Math.sin(n * 1.13 + .4) + .012 * Math.sin(n * 2.31));
    const distances = [0, width * .66, width, width + .31, width + .63];
    for (let ring = 0; ring < rings.length; ring++) {
      const point = p.clone().addScaledVector(inward, distances[Math.min(ring, 2)]);
      if (ring > 2) point.lerp(new T.Vector2(0, -2.7), ring === 3 ? .14 : .3);
      rings[ring].push(point);
    }
  }
  const sections = [0, .16, .34, .55, .76, 1], rows = sections.length + 2;
  const positions: number[] = [], colors: number[] = [], uv: number[] = [], indices: number[] = [];
  const vertex = (i: number, r: number) => {
    const p = rings[0][i], crest = gardenSoilHeight(p.x, -p.y);
    if (r >= sections.length) return new T.Vector3(rings[r - 3][i].x, r === sections.length ? -.32 : POND_BOTTOM_LEVEL, -rings[r - 3][i].y);
    const t = sections[r], point = p.clone().lerp(rings[2][i], t);
    const power = 1.05 + .35 * Math.sin(i * .47 + .9);
    return new T.Vector3(point.x, T.MathUtils.lerp(crest, WATER_LEVEL, Math.pow(t, power)), -point.y);
  };
  for (let i = 0; i <= count; i++) {
    const p = rings[0][i], crestColor = gardenSurfaceColor(p.x, -p.y);
    const wet = new T.Color('#4b5b48').lerp(new T.Color('#55584c'), T.MathUtils.smoothstep(soilTexture(p.x, -p.y), .25, .8));
    for (let r = 0; r < rows; r++) {
      const point = vertex(i, r), t = sections[Math.min(r, sections.length - 1)];
      const dampReach = .12 + .23 * (.5 + .5 * Math.sin(i * .39 + 1.7));
      const color = crestColor.clone().lerp(wet, T.MathUtils.smoothstep(t, dampReach, .84) * (.75 + .2 * Math.sin(i * .71) ** 2));
      if (r >= sections.length) color.lerp(new T.Color('#34473e'), r === sections.length ? .55 : 1);
      positions.push(point.x, point.y, point.z); colors.push(color.r, color.g, color.b);
      uv.push((point.x - SOIL_PLOT[0]) / (SOIL_PLOT[1] - SOIL_PLOT[0]), (SOIL_PLOT[3] - point.z) / (SOIL_PLOT[3] - SOIL_PLOT[2]));
      if (i < count && r < rows - 1) {
        const a = i * rows + r, b = a + rows;
        if (signedArea < 0) indices.push(a, a + 1, b, a + 1, b + 1, b);
        else indices.push(a, b, a + 1, a + 1, b, b + 1);
      }
    }
  }
  const geometry = k.geometry(new T.BufferGeometry()); geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3)); geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geometry.setIndex(indices); geometry.computeVertexNormals();
  const normals = geometry.getAttribute('normal');
  for (let i = 0; i <= count; i++) {
    const p = rings[0][i], d = .005;
    const normal = new T.Vector3(-(gardenSoilHeight(p.x + d, -p.y) - gardenSoilHeight(p.x - d, -p.y)) / (2 * d), 1,
      -(gardenSoilHeight(p.x, -p.y + d) - gardenSoilHeight(p.x, -p.y - d)) / (2 * d)).normalize();
    normals.setXYZ(i * rows, normal.x, normal.y, normal.z);
  }
  geometry.userData.pondBank = { rings: rings.map(ring => ring.map(point => point.toArray())), water: WATER_LEVEL, bottom: POND_BOTTOM_LEVEL, crest: outline.map(p => gardenSoilHeight(p.x, -p.y)), rows };
  k.mesh(parent, geometry, soilMaterial, [0, 0, 0]);
  const bottomGeometry = k.geometry(new T.ShapeGeometry(new T.Shape(rings[4]))); bottomGeometry.rotateX(-Math.PI / 2);
  k.mesh(parent, bottomGeometry, k.material('#354b3e', .99), [0, POND_BOTTOM_LEVEL, 0]);
  return rings[2];
}

/** Ground-hugging fern fronds connect the shore to the moss, in one instanced draw. */
function ferns(k: Kit, patches: PlantPatch[], seed: number) {
  const rand = random(seed), vertices: number[] = [], uv: number[] = [];
  const triangle = (a: Point, b: Point, c: Point) => { vertices.push(...a, ...b, ...c); uv.push(0, 0, .5, 1, 1, 0); };
  for (let n = 1; n < 11; n++) {
    const t = n / 11, z = t * .87, y = Math.sin(t * Math.PI * .78) * .29;
    const breadth = Math.sin(t * Math.PI) * .19;
    for (const side of [-1, 1]) {
      const base: Point = [0, y, z], shoulder: Point = [side * breadth * .7, y + .018, z + .017];
      const tip: Point = [side * breadth, y - .018, z + .11];
      triangle(base, shoulder, tip); triangle(base, tip, [side * breadth * .45, y - .025, z + .075]);
    }
    const nextT = (n + 1) / 11, nextY = Math.sin(nextT * Math.PI * .78) * .29;
    triangle([-.006, y, z], [.006, y, z], [0, nextY, nextT * .87]);
  }
  const geometry = k.geometry(new T.BufferGeometry()); geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3)); geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geometry.computeVertexNormals();
  const material = k.material('#53694b', .98); material.side = T.DoubleSide;
  const leaves = new T.InstancedMesh(geometry, material, patches.length * 6), transform = new T.Object3D();
  patches.forEach(([x, y, z, size], patch) => {
    for (let frond = 0; frond < 6; frond++) {
      transform.position.set(x, y, z); transform.rotation.set((rand() - .5) * .32, frond * 2.399 + patch, (rand() - .5) * .18);
      const scale = size * (.8 + rand() * .3); transform.scale.setScalar(scale); transform.updateMatrix();
      leaves.setMatrixAt(patch * 6 + frond, transform.matrix); leaves.setColorAt(patch * 6 + frond, new T.Color().setHSL(.22 + rand() * .035, .12 + rand() * .1, .65 + rand() * .2));
    }
  });
  leaves.castShadow = true; leaves.receiveShadow = true; leaves.name = 'ShoreFerns'; return leaves;
}

/** Three connected low-leaf communities knit the planted shoulders together. */
function shoreGroundCover(k: Kit, heightAt: (x: number, z: number) => number) {
  const group = new T.Group(); group.name = 'ShoreGroundCover';
  const rand = random(4242), vertices: number[] = [];
  for (let leaf = 0; leaf < 7; leaf++) {
    const a = leaf * 2.399, dx = Math.cos(a), dz = Math.sin(a), r = .012 + leaf * .004;
    const length = .068 + leaf % 3 * .018, width = .019 + leaf % 2 * .007, h = .025 + leaf % 3 * .018;
    const base: Point = [dx * r, .005, dz * r], tip: Point = [dx * (r + length), h * .8, dz * (r + length)];
    const mid: Point = [dx * (r + length * .49), h, dz * (r + length * .49)];
    const left: Point = [mid[0] - dz * width, h * .65, mid[2] + dx * width], right: Point = [mid[0] + dz * width, h * .65, mid[2] - dx * width];
    vertices.push(...base, ...left, ...mid, ...left, ...tip, ...mid, ...tip, ...right, ...mid, ...right, ...base, ...mid);
  }
  const communities: { points: PlanPoint[]; count: number }[] = [
    { points: [[-3.06,3.8],[-2.85,3.73],[-2.66,4.15],[-2.68,4.62],[-2.31,4.97],[-1.72,5.18],[-1.85,5.42],[-2.5,5.38],[-3.08,4.97],[-3.12,4.36]], count: 150 },
    { points: [[1.12,.37],[1.48,.16],[2.47,.28],[2.89,.84],[2.98,1.48],[2.45,2.15],[1.75,2.07],[1.2,1.65],[1.45,1.1]], count: 110 },
    { points: [[-3.06,.24],[-2.65,.07],[-2.23,.16],[-2.6,.62],[-2.79,1.3],[-2.89,1.7],[-3.08,1.41],[-3.13,.67]], count: 75 },
  ];
  communities.push({ points: [[2.87,2.72],[3.18,2.7],[3.2,3.8],[2.58,4.3],[2.55,4.08],[2.79,3.65],[2.82,3.03]], count: 60 });
  const hole = pondOutline(), instances: Point[] = [];
  for (const { points, count } of communities) {
    const polygon = points.map(([x,z]) => new T.Vector2(x,z)), bounds = new T.Box2().setFromPoints(polygon);
    let placed = 0;
    for (let attempt = 0; placed < count && attempt < count * 50; attempt++) {
      const x = T.MathUtils.lerp(bounds.min.x,bounds.max.x,rand()), z = T.MathUtils.lerp(bounds.min.y,bounds.max.y,rand());
      if (!withinContour(x,z,polygon) || withinContour(x,-z,hole)) continue;
      instances.push([x,heightAt(x,z)-.003,z]); placed++;
    }
  }
  const geometry = k.geometry(new T.BufferGeometry()); geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3)); geometry.computeVertexNormals();
  const material = k.material('#5d7452',.97); material.side = T.DoubleSide;
  const leaves = new T.InstancedMesh(geometry,material,instances.length), transform = new T.Object3D();
  instances.forEach((at,i)=>{
    transform.position.set(...at); transform.rotation.set(0,rand()*Math.PI*2,0); transform.scale.setScalar(.83+rand()*.45); transform.updateMatrix(); leaves.setMatrixAt(i,transform.matrix);
    leaves.setColorAt(i,new T.Color().setHSL(.23+rand()*.025,.08+rand()*.09,.72+rand()*.16));
  });
  leaves.name='ConnectedShoreHerbs'; leaves.castShadow=leaves.receiveShadow=true; leaves.computeBoundingBox(); leaves.computeBoundingSphere(); group.add(leaves);
  const litterGeometry=k.geometry(new T.BufferGeometry()); litterGeometry.setAttribute('position',new T.Float32BufferAttribute([0,0,-.035,-.018,.004,0,0,.009,.044,0,0,-.035,0,.009,.044,.02,.002,0],3)); litterGeometry.computeVertexNormals();
  const litterMaterial=k.material('#71664e',.99); litterMaterial.side=T.DoubleSide;
  const litter=new T.InstancedMesh(litterGeometry,litterMaterial,33);
  for(let i=0;i<33;i++){
    const at=instances[(i*47)%instances.length]; transform.position.set(at[0],at[1]+.006,at[2]); transform.rotation.set(0,rand()*Math.PI*2,0); transform.scale.setScalar(.55+rand()*.4); transform.updateMatrix(); litter.setMatrixAt(i,transform.matrix);
  }
  litter.receiveShadow=true; group.add(litter); group.userData.communities=communities.map(({count,points})=>({count,points})); return group;
}

/** An irregular, low shoreline opens into a pool; planted ground continues into the side garden. */
export function CourtyardGarden(k: Kit) {
  const group = new T.Group(); group.name = 'CourtyardGarden'; group.userData.decorative = true;
  const rand = random(1947);
  const soil = k.material('#ffffff', 1), moss = k.material('#ffffff', 1), stone = k.material('#7b858a', .96);
  stone.name = 'GardenBankStone';
  const soilTint = new T.Color('#969780'), mossTint = new T.Color('#687c56');
  const groundMap = k.texture((ctx, size) => {
    ctx.fillStyle = '#c5c9b0'; ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 90; i++) {
      const x = rand() * size, y = rand() * size, radius = 20 + rand() * 90;
      const wash = ctx.createRadialGradient(x, y, 0, x, y, radius); wash.addColorStop(0, i % 3 ? '#5a704e72' : '#c3af8055'); wash.addColorStop(1, '#78816200');
      ctx.fillStyle = wash; ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }
    for (let i = 0; i < 17000; i++) { ctx.fillStyle = i % 3 ? '#34492d28' : '#efebcb44'; ctx.fillRect(rand() * size, rand() * size, 1 + rand(), 1 + rand()); }
  }, 512);
  groundMap.wrapS=groundMap.wrapT=T.RepeatWrapping;groundMap.repeat.set(2.2,2.2);
  for (const mat of [soil, moss]) {
    mat.vertexColors = true; mat.map=groundMap;mat.bumpMap = groundMap; mat.bumpScale = .004;
    // Keep the dry perimeter matched to the surrounding ground, while the moss
    // interior carries actual pigment/grain rather than only a smooth vertex tint.
    mat.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',T.ShaderChunk.map_fragment.replace(
        'diffuseColor *= sampledDiffuseColor;',
        'diffuseColor.rgb *= mix(vec3(1.0), sampledDiffuseColor.rgb, smoothstep(0.01, 0.065, vColor.g - vColor.r));',
      ));
    };
    mat.customProgramCacheKey=()=> 'garden-ground-pigment-1';
  }
  // Dry earth also carries pigment; the old green-only gate erased all texture
  // from the broad dry banks. Fade only at the garden plot's actual outer edge.
  const shoreSoil = k.ownMaterial(moss.clone());
  shoreSoil.onBeforeCompile = shader => {
    shader.vertexShader = 'varying vec2 vShoreGround;\n' + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvShoreGround = position.xz;');
    shader.fragmentShader = 'varying vec2 vShoreGround;\n' + shader.fragmentShader.replace('#include <map_fragment>', T.ShaderChunk.map_fragment.replace(
      'diffuseColor *= sampledDiffuseColor;',
      'float edgeDistance = min(min(vShoreGround.x + 3.65, 3.65 - vShoreGround.x), min(vShoreGround.y + 0.76, 5.84 - vShoreGround.y)); diffuseColor.rgb *= mix(vec3(1.0), sampledDiffuseColor.rgb, smoothstep(0.02, 0.18, edgeDistance));',
    ));
  };
  shoreSoil.customProgramCacheKey = () => 'shore-ground-dry-and-wet-46';
  stone.map = k.texture((ctx, size) => {
    ctx.fillStyle = '#e4e3e0'; ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 10000; i++) {
      const value = 185 + Math.floor(rand() * 65); ctx.fillStyle = `rgba(${value},${value},${value},${.15 + rand() * .2})`;
      ctx.fillRect(rand() * size, rand() * size, .6 + rand() * 1.7, .7 + rand() * 2.4);
    }
    for(let i=0;i<45;i++){
      const x=rand()*size,y=rand()*size,r=12+rand()*55;const wash=ctx.createRadialGradient(x,y,0,x,y,r);
      wash.addColorStop(0,i%3?'#69798020':'#ffffff20');wash.addColorStop(1,'#79878b00');ctx.fillStyle=wash;ctx.fillRect(x-r,y-r,r*2,r*2);
    }
    ctx.strokeStyle = '#68737b27'; ctx.lineWidth = .6;
    for (let i = 0; i < 42; i++) {
      let x=rand()*size,y=rand()*size;const angle=rand()*Math.PI*2;ctx.beginPath();ctx.moveTo(x,y);
      for(let j=0;j<4;j++){x+=Math.cos(angle)*(.8+rand()*2.8)+(rand()-.5)*2;y+=Math.sin(angle)*(.8+rand()*2.8)+(rand()-.5)*2;ctx.lineTo(x,y);}ctx.stroke();
    }
  }, 512); stone.bumpMap = stone.map; stone.bumpScale = .012; stone.vertexColors = true;
  const boulders = [0, 1, 2].map(variant => {
    const raw = new T.IcosahedronGeometry(1, 3), position = raw.getAttribute('position');
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i), y = position.getY(i), z = position.getZ(i), angle = Math.atan2(z, x);
      const section = Math.PI * 2 / 7, facet = Math.cos(section / 2) / Math.cos(((angle + Math.PI * 3) % section) - section / 2);
      const outline = facet * (1 + .09 * Math.sin(angle * 3 + variant * .7) + .045 * Math.cos(angle * 5 - variant));
      const root = .62 + .38 * T.MathUtils.smoothstep(y, -.72, .08);
      // A leaning shoulder falls into a shallow upper hollow; the buried root tapers on every side.
      // No coordinate clipping creates a horizontal lid, vertical fascia, or constant-thickness slab.
      const hollow = Math.exp(-((x - .03) ** 2 / .23 + (z - .16) ** 2 / .27)) * T.MathUtils.smoothstep(y, .12, .8);
      const height = y * .84 + x * (.3 + variant * .035) - z * .21 - hollow * (.34 + variant * .025) + x * z * .1;
      position.setXYZ(i, x * outline * root * (.98 + z * .08) + y * .11,
        height * (variant === 2 ? .9 : 1), z * outline * root * (.88 - x * .1) + y * .055);
    }
    const geometry = k.geometry(toCreasedNormals(raw,.42));
    const p = geometry.getAttribute('position'), color: number[] = [];
    for (let vertex = 0; vertex < p.count; vertex++) {
      const damp = .66 + T.MathUtils.smoothstep(p.getY(vertex), -.6, .17) * .34;
      const tone = damp * (.96 + .04 * Math.sin(p.getX(vertex) * 7 + p.getZ(vertex) * 5 + variant));
      color.push(tone * .98, tone, tone * 1.015);
    }
    geometry.setAttribute('color', new T.Float32BufferAttribute(color, 3)); geometry.computeBoundingBox();
    geometry.userData.bankStoneVariant = variant; return geometry;
  });
  let stoneIndex = 0;
  const rock = (parent: T.Group, at: Point, size: Point, angle: number, variant = stoneIndex++ % 3) => {
    const mesh = k.mesh(parent, boulders[variant], stone, at, size); mesh.rotation.set(.06 * Math.sin(angle * 3), angle, .07 * Math.cos(angle * 2));
    if (parent.name === 'CentralPoolGarden') {
      mesh.updateMatrixWorld(true); const bounds = new T.Box3().setFromObject(mesh);
      mesh.position.x += Math.max(0, -2.84 - bounds.min.x) - Math.max(0, bounds.max.x - 2.99);
      mesh.position.z += Math.max(0, -.09 - bounds.min.z) - Math.max(0, bounds.max.z - 5.54);
    }
    return mesh;
  };
  const terrain: ReturnType<typeof groundShape>[] = [];
  const bed = (parent: T.Group, points: PlanPoint[], material = moss, lift = .033) => {
    const patch = groundShape(k, contour(points, [0, 0], 1, 64), material === moss ? mossTint : soilTint, lift, Infinity, [], parent.name==='CentralPoolGarden'?'#8b927d':'#aaa996'); terrain.push(patch);
    return k.mesh(parent, patch.geometry, material, [0, 0, 0]);
  };
  const groundHeight = (x: number, z: number) => terrain.reduce((height, patch) => {
    const sample = patch.sample(x, z); return sample.inside ? Math.max(height, sample.height) : height;
  }, GROUND_LEVEL);
  const grounded = (patches: PlantPatch[]): PlantPatch[] => patches.map(([x, , z, height]) => [x, groundHeight(x, z) - .002, z, height]);

  const center = new T.Group(); center.name = 'CentralPoolGarden'; group.add(center);
  const cutOutline = pondOutline();
  const waterOutline = pondBank(k, center, cutOutline, shoreSoil);
  // Soil rises behind the three planted stone shoulders, then settles beneath the walks.
  // Moss and root earth belong to this same surface, rather than overlapping flat sheets.
  const [x0,x1,z0,z1]=SOIL_PLOT;
  const plotOutline=[[x0,z0],[x1,z0],[x1,z1],[x0,z1],[x0,z0]].map(([x,z])=>new T.Vector2(x,-z));
  const plot=groundShape(k,plotOutline,new T.Color('#78856b'),.14,Infinity,[cutOutline],'#8b927d',true);terrain.push(plot);
  const plotMesh=k.mesh(center,plot.geometry,shoreSoil,[0,0,0]);plotMesh.name='ContinuousGardenSoil';
  // The lake stone is a distant anchor beyond open water, with a lower companion rather than a central statue.
  gardenRock(k, center, [1.76, groundHeight(1.76, .88) - .06, .88], .98, -.62);
  gardenRock(k, center, [2.35, groundHeight(2.35, .54) - .025, .54], .5, .91);
  // Three composed outcrops replace the perimeter sequence. Within each group, one mass carries the gesture.
  const stoneGroups = [
    {
      name: 'ScholarRockRoot', angle: -.42,
      pieces: [
        [1.35, .04, 1.17, .33, .22, .28, 1],
        [1.3, .065, 1.84, .38, .28, .34, 0],
        [1.75, .02, 2.08, .30, .23, .28, 2],
        [1.02, .045, 1.59, .23, .21, .25, 1],
        [2.24, .018, .92, .33, .2, .27, 0],
      ],
    },
    {
      name: 'ForegroundMossOutcrop', angle: -.62,
      pieces: [
        [-2.27, .025, 4.6, .49, .43, .45, 1],
        [-2.56, -.018, 4.17, .35, .2, .33, 0],
        [-1.65, -.09, 4.94, .38, .18, .28, 2],
        [-1.32, -.14, 4.94, .19, .095, .17, 0],
        [-2.64, -.07, 4.65, .18, .13, .22, 2],
      ],
    },
    {
      name: 'WestLowOutcrop', angle: .29,
      pieces: [
        [-2.19, -.014, .54, .54, .24, .34, 0],
        [-2.49, -.075, .99, .31, .16, .3, 1],
        [-1.69, -.11, .38, .23, .125, .22, 2],
        [-2.6, -.12, 1.35, .18, .11, .22, 2],
      ],
    },
    {
      // One stone crosses the right bank's crest and waterline, with its outer toe buried in soil.
      name: 'EastBankEmbeddedStone', angle: -.18,
      pieces: [[2.77, -.02, 3.23, .34, .31, .3, 1], [2.65, -.09, 3.65, .28, .18, .25, 0], [2.89, .05, 2.92, .26, .21, .27, 2]],
    },
  ];
  for (const { angle, pieces } of stoneGroups) {
    for (const [x, y, z, sx, sy, sz, variant] of pieces) rock(center, [x, y, z], [sx, sy, sz], angle, variant);
  }
  center.userData.revetment = { groups: stoneGroups.map(({ name, pieces }) => ({ name, stones: pieces.length })), stones: stoneGroups.reduce((sum, group) => sum + group.pieces.length, 0), variants: 3 };
  k.batch(center);

  const water = createGardenWater(k, waterOutline); center.add(water.surface);
  // Fine arcs and a small, uneven group of floating leaves provide a scale cue at the quiet bank.
  const ripple = k.ownMaterial(new T.MeshBasicMaterial({ color: '#99b7a4', transparent: true, opacity: .08, depthWrite: false }));
  for (const [x, z, radius] of [[-.77, 3.8, .29], [-.77, 3.8, .46], [-.77, 3.8, .69], [1.02, 3.1, .51]]) {
    const ring = k.mesh(center, k.geometry(new T.RingGeometry(radius, radius + .006, 64, 1, .2, Math.PI * 1.55)), ripple, [x, WATER_LEVEL + .002, z]); ring.rotation.x = -Math.PI / 2; ring.scale.y = .72; ring.castShadow = false; ring.receiveShadow = false;
  }
  // Two water lilies sit among the pads, with cupped outer petals and upright centres.
  const petal=k.material('#ffd1be',.74), heart=k.material('#ffb431',.76);
  const blooms=new T.Group();
  for (const [x,z,size] of [[-1.42,4.18,.116],[1.1,3.25,.087]]) {
    for(let i=0;i<14;i++) {
      const a=i*2.4, inner=i>8, r=size*(inner ? .32 : .69);
      const bud=k.mesh(blooms,k.leaf,petal,[x+r*Math.cos(a),WATER_LEVEL+size*(inner ? .86 : .52),z+r*Math.sin(a)],[size*.75,.021,size*.3]);
      bud.rotation.order='YXZ'; bud.rotation.y=-a; bud.rotation.z=inner?1.17:.48;
    }
    k.mesh(blooms,k.leaf,heart,[x,WATER_LEVEL+size,z],[size*.33,size*.32,size*.33]);
  }
  k.batch(blooms); center.add(blooms);
  const leafMat = k.material('#6f865a', .75);
  for (const [x, z, radius, angle] of [[-1.62, 4.31, .15, -.4], [-1.35, 4.38, .115, 1.5], [-1.5, 4.06, .09, .3], [-1.79, 4.16, .08, -.9]]) {
    const lily = k.mesh(center, k.geometry(new T.CircleGeometry(radius, 24, .1, Math.PI * 1.85)), leafMat, [x, WATER_LEVEL + .007, z]); lily.rotation.x = -Math.PI / 2; lily.rotation.z = angle; lily.castShadow = false;
  }
  center.add(Planting(k, grounded([
    [2.52, 0, .7, .47], [2.67, 0, 1.05, .31], [2.38, 0, .48, .27],
    [-2.97, 0, 4.12, .4], [-2.94, 0, 4.31, .29], [-3.03, 0, 3.93, .25],
    [-2.82, 0, 1.29, .28],
  ]), 1933));
  center.add(ferns(k, grounded([
    [2.57, 0, 1.35, .5], [2.39, 0, .83, .36], [2.68, 0, .49, .32], [1.75, 0, 1.8, .32], [2.2, 0, 2.0, .28], [2.99, 0, 3.32, .38], [2.87, 0, 3.81, .3],
    [-2.85, 0, 4.52, .43], [-3.05, 0, 4.16, .34], [-2.93, 0, 4.42, .31],
    [-2.85, 0, 1.66, .34], [-2.75, 0, 1.16, .27],
  ]), 1926));
  // Two overlapping root communities give the rock a planted shoulder and the foreground a low, continuous mass.
  const rootShrubs = Shrubbery(k, grounded([[2.63, 0, 1.22, .64], [-2.85, 0, 4.4, .46], [2.98, 0, 3.02, .38]]), 2016);
  rootShrubs.name = 'PoolRootShrubs'; center.add(rootShrubs);
  center.add(shoreGroundCover(k,groundHeight));

  // Two low moss banks extend beneath the side gallery and pine. The gallery's entire walking axis stays clear.
  const side = new T.Group(); side.name = 'WestPineGround'; group.add(side);
  bed(side, [[-10.8, 7.08], [-9.39, 7.17], [-8.4, 7.04], [-7.34, 7.15], [-6.25, 7.25], [-6.13, 8.25], [-6.56, 9.17], [-8.04, 9.38], [-9.54, 9.21], [-10.72, 8.83]], moss, .043);
  bed(side, [[-10.82, 3.54], [-9.7, 3.49], [-8.53, 3.6], [-7.36, 3.4], [-6.31, 3.66], [-6.42, 4.58], [-7.85, 4.84], [-9.3, 4.7], [-10.7, 4.84]], moss);
  for (const [x, z, sx, sz, angle] of [[-9.87, 8.61, .35, .25, .7], [-9.38, 8.9, .26, .23, -.3], [-6.7, 4.44, .27, .31, .3], [-10.5, 4.08, .23, .31, -.3]]) rock(side, [x, .072, z], [sx, .07, sz], angle);
  k.batch(side);
  side.add(ferns(k, grounded([[-10.32, .075, 8.29, .58], [-9.59, .075, 8.72, .5], [-7.38, .075, 8.69, .56], [-6.58, .07, 7.81, .43], [-10.14, .075, 4.23, .48], [-8.99, .075, 3.99, .43], [-7.79, .075, 4.25, .48], [-6.76, .075, 3.87, .4]]), 1973));
  side.add(Shrubbery(k, grounded([[-10.46, .075, 7.7, .54], [-9.08, .075, 8.85, .48], [-6.78, .075, 8.52, .46], [-9.74, .075, 3.87, .49], [-7.29, .075, 3.83, .44]]), 1983));

  const screenBed = new T.Group(); screenBed.name = 'BambooBehindMoonWall'; group.add(screenBed);
  bed(screenBed, [[.37, 6.81], [1.5, 6.73], [2.73, 6.77], [2.98, 7.18], [1.87, 7.28], [.46, 7.22]], moss); k.batch(screenBed);
  screenBed.add(Bamboo(k, [[.72, 7.01, 2.73], [1.07, 6.93, 3.05], [1.52, 7.03, 2.81], [1.99, 6.97, 3.37], [2.51, 7.01, 3.08], [2.76, 6.94, 2.61]], 1939, GROUND_LEVEL, .75, .35));
  screenBed.add(ferns(k, grounded([[.57, .075, 7.02, .33], [1.73, .075, 7.06, .31], [2.7, .075, 7.1, .29]]), 1940));

  const study = new T.Group(); study.name = 'StudyBorrowedBamboo'; group.add(study);
  bed(study, [[-5.11, -8.54], [-4.73, -8.67], [-4.07, -8.43], [-4.02, -7.41], [-4.08, -6.01], [-4.57, -5.83], [-5.12, -6.14], [-5.15, -7.51]], moss, .033); k.batch(study);
  study.add(Bamboo(k, [[-4.56, -8.15, 2.68], [-4.48, -7.81, 3.21], [-4.57, -7.31, 2.83], [-4.47, -6.87, 3.09], [-4.54, -6.27, 2.57]], 1953, GROUND_LEVEL, .55, .7));
  study.add(ferns(k, grounded([[-4.91, .03, -7.96, .38], [-4.36, .03, -7.46, .3], [-4.87, .03, -6.35, .37]]), 1954));

  const north = Bamboo(k, [[-1.8, -11.5, 2.65], [-1.05, -11.51, 2.38], [1.3, -11.49, 2.81], [1.93, -11.5, 2.49]], 1928, .1, .6, .18); north.name = 'NorthBorrowedBamboo'; group.add(north);
  const west = Bamboo(k, [[-8.55, -5.5, 2.43], [-7.95, -5.51, 2.85], [-7.35, -5.49, 2.61]], 1944, .1, .7, .14); west.name = 'LibraryBorrowedBamboo'; group.add(west);
  const edgePatches: PlantPatch[] = [[-11.55, .08, -3.61, .25], [-11.56, .08, -2.87, .29], [-11.53, .08, -2.13, .26], [-11.56, .08, -.83, .23], [-11.52, .08, .42, .25]];
  const edge = Planting(k, edgePatches, 1965); edge.name = 'WestBoundaryPlanting'; group.add(edge);
  return {
    group,
    setTime: water.setTime,
    get waterPending() { return water.pending; },
    get waterReflectionUpdates() { return water.surface.userData.reflectionUpdates as number; },
    get waterReflectionSize() { return water.surface.userData.reflectionSize as number; },
    setLight(mix: number) { water.setLight(mix); ripple.opacity = T.MathUtils.lerp(.08, .035, mix); },
    setWaterView(enclosed: boolean, low: boolean, mobile: boolean) { water.setView(enclosed, low, mobile); },
    dispose() { water.dispose(); },
  };
}
