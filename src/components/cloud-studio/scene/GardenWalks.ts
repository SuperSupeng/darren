import * as T from 'three';
import { Kit, random } from './kit';
import { GARDEN_PATHS } from './gardenPlan';

type P = [number, number];
type Rect = [number, number, number, number];
type Triangle = { points: P[]; bounds: Rect };
const TOP = .068, BED = .060, BOTTOM = .018, JOINT = .008, EDGE = .125;

function area(points: P[]) {
  return points.reduce((sum, p, i) => { const q = points[(i + 1) % points.length]; return sum + p[0] * q[1] - q[0] * p[1]; }, 0) * .5;
}
function distanceToSegment(p: P, a: P, b: P) {
  const dx = b[0] - a[0], dz = b[1] - a[1];
  const t = T.MathUtils.clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1);
  return Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dz * t);
}
function simplify(points: P[], tolerance = .0035): P[] {
  const reduce = (line: P[]): P[] => {
    let index = 0, maximum = tolerance;
    for (let i = 1; i < line.length - 1; i++) {
      const distance = distanceToSegment(line[i], line[0], line[line.length - 1]);
      if (distance > maximum) { maximum = distance; index = i; }
    }
    return index ? [...reduce(line.slice(0, index + 1)).slice(0, -1), ...reduce(line.slice(index))] : [line[0], line[line.length - 1]];
  };
  const mid = Math.floor(points.length / 2);
  return [...reduce(points.slice(0, mid + 1)).slice(0, -1), ...reduce([...points.slice(mid), points[0]]).slice(0, -1)];
}
function contains(p: P, outline: P[]) {
  let inside = false;
  for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
    const a = outline[i], b = outline[j];
    if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
  }
  return inside;
}
function triangles(loops: P[][]): Triangle[] {
  const result: Triangle[] = [], holes = loops.filter(loop => area(loop) < 0);
  const outers = loops.filter(loop => area(loop) > 0);
  const owner = new Map(holes.map(hole => [hole, outers.filter(outer => contains(hole[0], outer)).sort((a, b) => area(a) - area(b))[0]]));
  for (const outer of outers) {
    const interior = holes.filter(hole => owner.get(hole) === outer);
    const flat = [outer, ...interior].flat();
    for (const indices of T.ShapeUtils.triangulateShape(outer.map(p => new T.Vector2(...p)), interior.map(h => h.map(p => new T.Vector2(...p))))) {
      const points = indices.map(i => flat[i]);
      result.push({ points, bounds: [Math.min(...points.map(p => p[0])), Math.max(...points.map(p => p[0])), Math.min(...points.map(p => p[1])), Math.max(...points.map(p => p[1]))] });
    }
  }
  return result;
}
function clip(points: P[], axis: 0 | 1, value: number, greater: boolean): P[] {
  const result: P[] = [];
  for (let i = 0; i < points.length; i++) {
    const a = points[i], b = points[(i + 1) % points.length];
    const da = (a[axis] - value) * (greater ? 1 : -1), db = (b[axis] - value) * (greater ? 1 : -1);
    if (da >= -1e-9) result.push(a);
    if ((da > 0 && db < 0) || (da < 0 && db > 0)) {
      const t = da / (da - db); result.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  }
  return result;
}
function inRect(points: P[], [x0, x1, z0, z1]: Rect) {
  return clip(clip(clip(clip(points, 0, x0, true), 0, x1, false), 1, z0, true), 1, z1, false);
}
function withoutRect(points: P[], [x0, x1, z0, z1]: Rect) {
  const middle = clip(clip(points, 0, x0, true), 0, x1, false);
  return [clip(points, 0, x0, false), clip(points, 0, x1, true), clip(middle, 1, z0, false), clip(middle, 1, z1, true)].filter(p => p.length > 2 && Math.abs(area(p)) > 1e-8);
}

/** A single road union is paved once: crossings never stack separate ribbon meshes. */
export function GardenWalks(k: Kit) {
  const group = new T.Group(); group.name = 'GardenWalks';
  const rand = random(532), stone = k.material('#9da8a5', .92);
  const grain = k.texture((ctx, s) => {
    ctx.fillStyle = '#edeee9'; ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 35; i++) {
      const x = rand() * s, y = rand() * s, r = 25 + rand() * 110;
      const stain = ctx.createRadialGradient(x, y, 0, x, y, r); stain.addColorStop(0, i % 3 ? '#7e8d8313' : '#fefcf026'); stain.addColorStop(1, '#80918100');
      ctx.fillStyle = stain; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    for (let i = 0; i < 14000; i++) { ctx.fillStyle = i % 4 ? '#586d600c' : '#ffffff29'; ctx.fillRect(rand() * s, rand() * s, .6 + rand(), .6 + rand()); }
  }, 512);
  grain.wrapS = grain.wrapT = T.RepeatWrapping;
  stone.map = grain; stone.bumpMap = grain; stone.bumpScale = .0025; stone.vertexColors = true;
  const mortar = k.material('#88948e', .98);

  const routes = GARDEN_PATHS.map(({ points, width }) => {
    const curve = new T.CatmullRomCurve3(points.map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal');
    const samples = curve.getSpacedPoints(Math.ceil(curve.getLength() / .12)).map(p => [p.x, p.z] as P);
    return { samples, radius: width / 2, start: curve.getTangentAt(0), end: curve.getTangentAt(1) };
  });
  const signedDistance = (x: number, z: number) => {
    let distance = Infinity;
    for (const route of routes) {
      let nearest = Infinity;
      for (let i = 1; i < route.samples.length; i++) {
        const a = route.samples[i - 1], b = route.samples[i];
        if (Math.min(a[0], b[0]) - x > nearest || x - Math.max(a[0], b[0]) > nearest || Math.min(a[1], b[1]) - z > nearest || z - Math.max(a[1], b[1]) > nearest) continue;
        nearest = Math.min(nearest, distanceToSegment([x, z], a, b));
      }
      const first = route.samples[0], last = route.samples[route.samples.length - 1];
      const capStart = -(x - first[0]) * route.start.x - (z - first[1]) * route.start.z;
      const capEnd = (x - last[0]) * route.end.x + (z - last[1]) * route.end.z;
      distance = Math.min(distance, Math.max(nearest - route.radius, capStart, capEnd));
    }
    return distance;
  };
  const all = routes.flatMap(r => r.samples), step = .09;
  const minX = Math.floor((Math.min(...all.map(p => p[0])) - .9) / step) * step;
  const minZ = Math.floor((Math.min(...all.map(p => p[1])) - .9) / step) * step;
  const nx = Math.ceil((Math.max(...all.map(p => p[0])) + .9 - minX) / step) + 1;
  const nz = Math.ceil((Math.max(...all.map(p => p[1])) + .9 - minZ) / step) + 1;
  const field = new Float32Array(nx * nz);
  for (let z = 0; z < nz; z++) for (let x = 0; x < nx; x++) field[x + z * nx] = signedDistance(minX + x * step, minZ + z * step);
  const key = (p: P) => `${Math.round(p[0] * 1e7)},${Math.round(p[1] * 1e7)}`;

  // Marching triangles extract one watertight boundary, including all junctions.
  const contours = (transform: (d: number) => number) => {
    const edges = new Map<string, { a: P; b: P }>();
    for (let z = 0; z < nz - 1; z++) for (let x = 0; x < nx - 1; x++) {
      const corners: P[] = [[minX + x * step, minZ + z * step], [minX + (x + 1) * step, minZ + z * step], [minX + (x + 1) * step, minZ + (z + 1) * step], [minX + x * step, minZ + (z + 1) * step]];
      const values = [field[x + z * nx], field[x + 1 + z * nx], field[x + 1 + (z + 1) * nx], field[x + (z + 1) * nx]].map(v => transform(v) + 1e-8);
      for (const indices of [[0, 1, 2], [0, 2, 3]]) {
        const cuts: P[] = [], inside = indices.filter(i => values[i] < 0);
        if (!inside.length || inside.length === 3) continue;
        for (let i = 0; i < 3; i++) {
          const a = indices[i], b = indices[(i + 1) % 3];
          if ((values[a] < 0) === (values[b] < 0)) continue;
          const t = values[a] / (values[a] - values[b]); cuts.push([corners[a][0] + (corners[b][0] - corners[a][0]) * t, corners[a][1] + (corners[b][1] - corners[a][1]) * t]);
        }
        const [a, b] = cuts, p = corners[inside[0]];
        const ordered = (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > 0 ? { a, b } : { a: b, b: a };
        if (key(ordered.a) !== key(ordered.b)) edges.set(key(ordered.a), ordered);
      }
    }
    const loops: P[][] = [];
    while (edges.size) {
      const first = edges.values().next().value!; let edge: typeof first | undefined = first;
      const loop: P[] = []; let end = first.b;
      while (edge) { loop.push(edge.a); end = edge.b; edges.delete(key(edge.a)); edge = edges.get(key(edge.b)); }
      if (key(end) !== key(first.a)) throw new Error('A garden walk boundary did not close.');
      if (loop.length > 2 && Math.abs(area(loop)) > .001) loops.push(simplify(loop));
    }
    return loops;
  };
  const outer = contours(d => d), inner = contours(d => d + EDGE), edging = contours(d => Math.max(d, -d - EDGE));
  const wholeTriangles = triangles(outer), innerTriangles = triangles(inner), edgeTriangles = triangles(edging);
  const paved: { position: number[]; color: number[]; uv: number[] } = { position: [], color: [], uv: [] };
  const bedding: typeof paved = { position: [], color: [], uv: [] };
  const emit = (buffer: typeof paved, points: T.Vector3[], color: number) => {
    for (const point of points) { buffer.position.push(point.x, point.y, point.z); buffer.color.push(color, color, color); buffer.uv.push(point.x * .8, point.z * .8); }
  };
  const top = (buffer: typeof paved, polygon: P[], y: number, color: number) => {
    const points = area(polygon) > 0 ? [...polygon].reverse() : polygon;
    for (let i = 1; i < points.length - 1; i++) emit(buffer, [points[0], points[i], points[i + 1]].map(p => new T.Vector3(p[0], y, p[1])), color);
  };
  const sides = (buffer: typeof paved, loop: P[], y: number, color: number) => {
    for (let i = 0; i < loop.length; i++) {
      const a = loop[i], b = loop[(i + 1) % loop.length];
      const aa = new T.Vector3(a[0], y, a[1]), bb = new T.Vector3(b[0], y, b[1]), ab = new T.Vector3(a[0], BOTTOM, a[1]), ba = new T.Vector3(b[0], BOTTOM, b[1]);
      emit(buffer, [aa, bb, ba, aa, ba, ab], color);
    }
  };
  wholeTriangles.forEach(t => top(bedding, t.points, BED, 1)); outer.forEach(loop => sides(bedding, loop, BED, 1));
  edgeTriangles.forEach(t => top(paved, t.points, TOP, .91)); outer.forEach(loop => sides(paved, loop, TOP, .8));

  // Large, single stones resolve the moon threshold, door arrivals and crossings.
  // Their footprints are cut out of the running bond; no slab lies under another.
  const landings: Rect[] = [
    [-3.5, -2, 7.23, 7.67], [-4.05, -2.2, 5.98, 6.98],
    [-5.95, -4.45, 5.25, 6.75], [3.35, 4.85, 5.65, 7.15],
    [-.75, .75, -2.15, -.65], [-4.85, -3.35, .05, 1.55],
    [3.35, 4.85, .05, 1.55], [-4.75, -3.4, 3.6, 4.8],
  ];
  const clippedTriangles = (rect: Rect) => innerTriangles.filter(t => t.bounds[0] < rect[1] && t.bounds[1] > rect[0] && t.bounds[2] < rect[3] && t.bounds[3] > rect[2]).map(t => inRect(t.points, rect)).filter(p => p.length > 2 && Math.abs(area(p)) > 1e-8);
  const slab = (parts: P[][], tone: number) => {
    const boundary = new Map<string, { a: P; b: P }>();
    for (const polygon of parts) {
      top(paved, polygon, TOP, tone);
      const outline = area(polygon) > 0 ? polygon : [...polygon].reverse();
      for (let i = 0; i < outline.length; i++) {
        const a = outline[i], b = outline[(i + 1) % outline.length], ka = key(a), kb = key(b);
        if (ka === kb) continue;
        const id = ka < kb ? `${ka}|${kb}` : `${kb}|${ka}`;
        if (boundary.has(id)) boundary.delete(id); else boundary.set(id, { a, b });
      }
    }
    for (const { a, b } of boundary.values()) {
      const aa = new T.Vector3(a[0], TOP, a[1]), bb = new T.Vector3(b[0], TOP, b[1]);
      const ab = new T.Vector3(a[0], BED, a[1]), ba = new T.Vector3(b[0], BED, b[1]);
      emit(paved, [aa, bb, ba, aa, ba, ab], tone * .86);
    }
  };
  landings.forEach((rect, i) => slab(clippedTriangles(rect), .96 + i % 3 * .012));
  const tileWidth = .72, tileLength = .92, gap = JOINT / 2;
  for (let row = Math.floor(minZ / tileLength); row < Math.ceil((minZ + nz * step) / tileLength); row++) {
    const shift = row % 2 ? tileWidth / 2 : 0;
    for (let column = Math.floor(minX / tileWidth) - 1; column < Math.ceil((minX + nx * step) / tileWidth); column++) {
      const x0 = column * tileWidth + shift, z0 = row * tileLength;
      const rect: Rect = [x0 + gap, x0 + tileWidth - gap, z0 + gap, z0 + tileLength - gap];
      let parts = clippedTriangles(rect);
      for (const [a, b, c, d] of landings) parts = parts.flatMap(p => withoutRect(p, [a - JOINT, b + JOINT, c - JOINT, d + JOINT]));
      const footprint = parts.reduce((sum, p) => sum + Math.abs(area(p)), 0);
      if (footprint < .00001) continue;
      // Tiny boundary offcuts become part of the solid edging, not pointed tiles.
      if (footprint < .035) {
        let fill = clippedTriangles([x0, x0 + tileWidth, z0, z0 + tileLength]);
        for (const [a, b, c, d] of landings) fill = fill.flatMap(p => withoutRect(p, [a - JOINT, b + JOINT, c - JOINT, d + JOINT]));
        slab(fill, .91);
      } else slab(parts, .96 + rand() * .055);
    }
  }
  for (const [buffer, material] of [[bedding, mortar], [paved, stone]] as const) {
    const geometry = k.geometry(new T.BufferGeometry()); geometry.setAttribute('position', new T.Float32BufferAttribute(buffer.position, 3)); geometry.setAttribute('uv', new T.Float32BufferAttribute(buffer.uv, 2));
    if (material.vertexColors) geometry.setAttribute('color', new T.Float32BufferAttribute(buffer.color, 3));
    geometry.computeVertexNormals(); k.mesh(group, geometry, material, [0, 0, 0]);
  }
  return group;
}
