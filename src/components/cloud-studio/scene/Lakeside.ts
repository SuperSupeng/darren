import * as T from 'three';
import type { Point, Zone } from '../config';
import { random, type Kit } from './kit';
import { lakeLight } from './LakeLight';
import { GARDEN_PATHS, GALLERY_POSTS, MOON_GATE } from './gardenPlan';

type Paint = number;
const tau = Math.PI * 2;
const ink = 0x1d3234,
  wood = 0x783f2b,
  red = 0xb34a2d,
  trim = 0xd6a256,
  paper = 0xffdfa1,
  lamp = 0xff642d;
const soft = 0x657462,
  stone = 0x88978c,
  boards = 0xb7845d;
// The fourth channel distinguishes floorboards from unlit paint and glowing paper.
const light = (color: Paint) => (color === boards ? -1 : color === lamp ? 0.84 : color === paper ? 0.72 : color === trim ? 0.28 : 0);
const point = (x: number, y: number, z: number): Point => [x, y, z];

// Build directly into flat, shaded triangles. A brush is a draw batch, never
// one scene node per tile, lantern or leaf. Positions are in walking coordinates.
function brush() {
  const xyz: number[] = [],
    tones: number[] = [];
  function face(a: Point, b: Point, c: Point, color: Paint, k = 1, fall = 1) {
    const r = ((color >> 16) * k) / 255,
      g = (((color >> 8) & 255) * k) / 255,
      bv = ((color & 255) * k) / 255,
      l = light(color);
    xyz.push(...a, ...b, ...c);
    tones.push(r, g, bv, l, r, g, bv, l, r * fall, g * fall, bv * fall, l);
  }
  function quad(a: Point, b: Point, c: Point, d: Point, color: Paint, k = 1) {
    face(a, b, c, color, k);
    face(a, c, d, color, k);
  }
  function box(x: number, y: number, z: number, w: number, h: number, d: number, col: Paint) {
    const [l, r, f, b, u, v] = [x - w / 2, x + w / 2, z + d / 2, z - d / 2, y + h / 2, y - h / 2];
    quad([l, u, f], [r, u, f], [r, u, b], [l, u, b], col, 1.1);
    quad([l, u, f], [r, u, f], [r, v, f], [l, v, f], col, 0.94);
    quad([l, u, b], [r, u, b], [r, v, b], [l, v, b], col, 0.7);
    quad([l, u, b], [l, u, f], [l, v, f], [l, v, b], col, 0.84);
    quad([r, u, b], [r, u, f], [r, v, f], [r, v, b], col, 0.65);
    quad([l, v, f], [r, v, f], [r, v, b], [l, v, b], col, 0.52);
  }
  function twig(a: Point, b: Point, r: number, s: number, color: Paint, n = 5) {
    const from = new T.Vector3(...a),
      to = new T.Vector3(...b),
      axis = to.clone().sub(from).normalize();
    const e = axis
      .clone()
      .cross(Math.abs(axis.y) > 0.95 ? new T.Vector3(0, 0, 1) : new T.Vector3(0, 1, 0))
      .normalize();
    const v = e.clone().cross(axis);
    const at = (p: T.Vector3, rad: number, i: number) =>
      p
        .clone()
        .addScaledVector(e, rad * Math.cos((tau * i) / n))
        .addScaledVector(v, rad * Math.sin((tau * i) / n))
        .toArray() as Point;
    for (let i = 0; i < n; i++)
      quad(
        at(from, r, i),
        at(from, r, i + 1),
        at(to, s, i + 1),
        at(to, s, i),
        color,
        0.84 + 0.23 * Math.sin((i * tau) / n),
      );
  }
  function stoneAt(x: number, y: number, z: number, r: number, h: number, d: number, col: Paint, twist = 0) {
    const ring = (i: number, k: number): Point => [
      x + r * Math.cos((i * tau) / 7 + twist) * k,
      y + h * (k < 1 ? 0.64 : 0),
      z + d * Math.sin((i * tau) / 7 + twist) * k,
    ];
    for (let i = 0; i < 7; i++) {
      const a = ring(i, 1),
        b = ring(i + 1, 1),
        c = ring(i + 1, 0.7),
        e = ring(i, 0.7);
      face(a, b, [x, y - h, z], col, 0.57);
      quad(a, b, c, e, col, 0.85 + 0.18 * Math.sin(twist + (i * tau) / 7));
      face(e, c, [x - r * 0.13, y + h, z + d * 0.08], col, 1.07);
    }
  }
  function geometry() {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(xyz, 3));
    g.setAttribute('pigment', new T.Float32BufferAttribute(tones, 4));
    return g;
  }
  return { face, quad, box, twig, stoneAt, geometry };
}
type Brush = ReturnType<typeof brush>;

function lantern(p: Brush, x: number, y: number, z: number, scale = 1) {
  p.twig([x, y + 0.22 * scale, z], [x, y + 0.82 * scale, z], 0.016, 0.016, ink);
  const ring = (i: number, h: number, radius: number): Point => [
    x + scale * radius * Math.cos(i * tau / 12), y + h * scale, z + scale * radius * Math.sin(i * tau / 12),
  ];
  for (let i = 0; i < 12; i++) {
    for (const s of [-1, 1]) {
      const a = (j: number) => ring(j, 0, .225);
      const b = (j: number) => ring(j, s * .16, .196);
      const c = (j: number) => ring(j, s * .24, .105);
      const tone = (.92 + .08 * (i % 2)) * (s > 0 ? 1.05 : .86);
      p.quad(a(i), a(i + 1), b(i + 1), b(i), lamp, tone);
      p.quad(b(i), b(i + 1), c(i + 1), c(i), lamp, tone * .83);
      p.quad(c(i), c(i + 1), ring(i + 1, s * .29, .11), ring(i, s * .29, .11), trim);
    }
  }
  p.twig([x, y - 0.28 * scale, z], [x, y - 0.54 * scale, z], 0.018, 0.032, red);
}

// Swept hip roofs with a flared corner, painted soffit, ridge caps and radial tile lines.
function roof(p: Brush, x: number, y: number, z: number, w: number, d: number, h: number) {
  const ridge = Math.max(0.18, w * 0.55);
  const at = (side: number, u: number, v: number, lift = 0): Point => {
    const a = ridge + (w - ridge) * v;
    const corner = Math.abs(u) * v;
    const rise = h * (1 - v) ** 2 + h * 0.13 * (1 - v) + 0.19 * h * Math.pow(corner, 5) * v;
    const dir = side < 2 ? 1 : -1;
    return [x + (side % 2 ? a * dir : u * a), y + rise + lift, z + (side % 2 ? d * v * u : d * v * dir)];
  };
  for (let side = 0; side < 4; side++) {
    const count = side % 2 ? 12 : 24;
    for (let i = 0; i < count; i++) {
      const u = (i * 2) / count - 1,
        t = u + 2 / count;
      for (let j = 0; j < 5; j++) {
        const a = j / 5,
          b = a + 0.2;
        const tone = (0.82 + 0.15 * (i % 2) + 0.07 * j) * (side === 1 ? 0.75 : 1);
        p.quad(at(side, u, a), at(side, t, a), at(side, t, b), at(side, u, b), 0x35545a, tone);
        p.quad(
          at(side, u, a, 0.015),
          at(side, u + 0.012, a, 0.015),
          at(side, u + 0.012, b, 0.015),
          at(side, u, b, 0.015),
          0x77908b,
          tone,
        );
      }
      p.quad(at(side, u, 1), at(side, t, 1), at(side, t, 1, -0.19), at(side, u, 1, -0.19), ink);
      const lip = (v: number, y: number) => at(side, v, 1.006, y);
      p.quad(lip(u, -.12), lip(t, -.12), lip(t, -.16), lip(u, -.16), trim);
      // A scalloped drip edge follows the sweep of the roof.
      const mid = (u + t) / 2;
      p.face(lip(u, -.016), lip(t, -.016), lip(mid, -.098), 0x668584);
      p.face(lip(mid - .012, -.04), lip(mid + .012, -.04), lip(mid, -.078), ink);
      if (side % 2 === 0)
        p.box(x + (u + 1 / count) * w, y - 0.2, z + (side === 0 ? 1 : -1) * (d - 0.38), 0.115, 0.15, 0.62, wood);
    }
  }
  const high = y + h * 1.13;
  p.box(x, high + 0.08, z, 2 * ridge + 0.24, 0.21, 0.28, ink);
  for (const s of [-1, 1]) {
    p.twig([x + s * ridge, high + 0.08, z], [x + s * (ridge + 0.32), high + 0.48, z], 0.15, 0.032, trim);
    for (const direction of [-1, 1])
      for (let j = 0; j < 5; j++)
        p.twig(
          at(direction > 0 ? 0 : 2, s, j / 5, 0.06),
          at(direction > 0 ? 0 : 2, s, (j + 1) / 5, 0.06),
          0.075,
          0.075,
          ink,
        );
  }
  p.box(x, y - 0.28, z, w * 2 - 1.15, 0.18, d * 2 - 1.15, wood);
  p.box(x, y - 0.41, z, w * 2 - 1.76, 0.11, d * 2 - 1.76, trim);
}

function room(
  p: Brush,
  cap: Brush,
  x: number,
  z: number,
  w: number,
  d: number,
  top: number,
  door: number,
  tower = false,
) {
  function floor(p: Brush, y: number, height: number, halfX: number, halfZ: number, upper = false) {
    for (let s = 0; s < 4; s++) {
      const side = s % 2,
        dir = s < 2 ? 1 : -1;
      const width = side ? halfZ : halfX;
      const doorMid = side ? 0.8 - z : 0,
        gap = side ? 1 : 1.2;
      const wall = (u: number, h: number, span: number, tall: number, col: Paint, thick = 0.14, out = 0) => {
        const edge = dir * ((side ? halfX : halfZ) + out);
        p.box(
          x + (side ? edge : u),
          y + h,
          z + (side ? u : edge),
          side ? thick : span,
          tall,
          side ? span : thick,
          col,
        );
      };
      const ranges =
        s === door && !upper
          ? [
              [-width, doorMid - gap],
              [doorMid + gap, width],
            ]
          : [[-width, width]];
      for (const [a, b] of ranges) {
        const n = Math.ceil((b - a) / 1.63),
          span = (b - a) / n;
        wall((a + b) / 2, 0.42, b - a, 0.84, upper ? wood : 0xc9b592);
        wall((a + b) / 2, .105, b - a, .19, wood, .17);
        wall((a + b) / 2, .21, b - a, .024, trim, .178);
        wall((a + b) / 2, 0.84, b - a, 0.1, wood, 0.22);
        wall((a + b) / 2, (height + 0.44) / 2, b - a, height - 1.27, paper, 0.08);
        for (let i = 0; i < n; i++) {
          const u = a + span * i;
          // Recessed timber panels below the paper windows.
          const center = u + span / 2;
          wall(center, .49, span - .16, .51, 0x784630, .155);
          wall(center, .49, span - .28, .39, 0x9e6442, .16);
          for (let j = 1; j < 4; j++)
            wall(u + (j * span) / 4, (height + 0.44) / 2, 0.04, height - 1.27, wood, 0.125);
          for (const h of [1.15, height - 0.85]) wall(u + span / 2, h, span, 0.065, wood, 0.14);
        }
        for (let i = 0; i <= n; i++) {
          const post = a + i * span;
          wall(post, height / 2, .18, height, red, .215);
          wall(post, .13, .23, .26, ink, .265);
          wall(post, height - .75, .32, .14, wood, .33);
          wall(post, height - .65, .45, .07, trim, .39);
        }
      }
      wall(0, height - 0.44, width * 2, 0.39, wood, 0.27);
      wall(0, height - 0.55, width * 2, 0.045, trim, 0.28);
      wall(0, height - 0.15, width * 2, 0.22, ink, 0.28);
      if (s === 0 || s === door)
        for (const a of [-1, 1]) {
          lantern(
            p,
            x + (side ? dir * (halfX + 0.41) : a * (halfX - 0.38)),
            y + height - 1.03,
            z + (side ? a * (halfZ - 0.38) : dir * (halfZ + 0.41)),
            upper ? 0.86 : 1.24,
          );
        }
    }
  }
  floor(p, 0.12, top, w, d);
  p.box(x, .065, z, w * 2 + .6, .13, d * 2 + .6, wood);
  floorboards(p, x, .131, z, w, d);
  if (tower) {
    roof(cap, x, top + 0.1, z, w + 1.35, d + 1.2, 1.22);
    // The upper storey belongs to the removable roof.
    const upper = cap;
    upper.box(x, top + 1.35, z, 7.15, 0.25, 6.7, red);
    for (const s of [-1, 1]) {
      for (let i = -8; i <= 8; i++) upper.box(x + i * 0.4, top + 1.95, z + s * 3.27, 0.077, 1, 0.078, wood);
      upper.box(x, top + 2.38, z + s * 3.27, 6.9, 0.11, 0.13, red);
      upper.box(x + s * 3.38, top + 2.38, z, 0.13, 0.11, 6.54, red);
    }
    floor(cap, top + 1.47, 3.08, 2.9, 2.54, true);
    roof(cap, x, top + 4.6, z, 4.55, 4.02, 2.28);
  } else roof(cap, x, top + 0.1, z, w + 0.87, d + 0.84, 1.74);
}

function floorboards(p: Brush, x: number, y: number, z: number, w: number, d: number) {
  const count = Math.round(2 * d / .32);
  const row = 2 * d / count;
  for (let i = 0; i < count; i++) {
    const back = z - d + i * row, front = back + row - .007;
    const joint = x + w * Math.sin(i * 2.4) * .66;
    for (const [a, b] of [[x - w, joint], [joint + .006, x + w]]) {
      p.quad([a, y, back], [a, y, front], [b, y, front], [b, y, back], boards, .93 + .046 * Math.sin(i * 15.2 + a));
    }
  }
}

function maple(p: Brush, rand: () => number, x: number, z: number, h: number, pine = false, base = 0) {
  const colors = pine ? [0x143f38, 0x205847, 0x447154, 0x719154] : [0x932e20, 0xd0461d, 0xf77722, 0xffb629];
  const pt = (a: number, b: number, c: number) => point(x + a * h, base + b * h, z + c * h);
  const bend = rand() * 0.22 - 0.11;
  const trunk = [
    pt(0, -0.09, 0),
    pt(0.025, 0.22, 0.02),
    pt(bend, 0.39, 0),
    pt(bend - 0.044, 0.56, -0.02),
    pt(0.04, 0.81, 0),
  ];
  for (let i = 0; i < 4; i++)
    p.twig(trunk[i], trunk[i + 1], h * (0.048 - 0.009 * i), h * (0.039 - 0.009 * i), 0x432f29);
  for (let i = 0; i < 11; i++) {
    const a = 2.4 * i,
      y = 0.43 + i * 0.051,
      r = (0.38 - 0.018 * i) * (0.68 + rand() * 0.52);
    const at = (m: number, n: number) => pt(Math.cos(a) * r * m, y + n, Math.sin(a) * r * m);
    const elbow = at(0.58, -0.11),
      c = at(1, 0);
    p.twig(trunk[i < 5 ? 1 : i < 9 ? 2 : 3], elbow, 0.019 * h, 0.013 * h, 0x49372e);
    p.twig(elbow, c, 0.013 * h, 0.004 * h, 0x49372e);
    const radius = (0.134 + rand() * 0.078) * h;
    for (let j = 0; j < 6; j++) {
      const size = radius * (j === 0 ? 1 : 0.48 + rand() * 0.43);
      const cx = c[0] + Math.cos(j * 1.4) * radius * 0.63,
        cz = c[2] + Math.sin(j * 1.4) * radius * 0.63;
      const cy = c[1] + rand() * radius * 0.49;
      const k = Math.min(3, Math.floor(i * 0.135 + rand() * 2.7));
      // Broad, irregular fans with a darker underside. Separate the silhouettes
      // of the flat pine sprays and the more upright maple clusters.
      const twist = rand() * tau;
      const fan = (n: number) => {
        const a = twist + tau * (n % 10) / 10;
        const reach = size * (.81 + .2 * Math.sin(7 * a + twist) + .11 * Math.cos(3 * a));
        return point(cx + reach * Math.cos(a), cy + size * (.09 * Math.cos(a * 4) + .1 * Math.sin(a)), cz + .9 * reach * Math.sin(a));
      };
      const crown = point(cx - size * .19, cy + size * (pine ? .27 : .56), cz + size * .13);
      const shade = point(cx + size * .09, cy - size * (pine ? .2 : .4), cz);
      for (let n = 0; n < 10; n++) {
        const a = fan(n), b = fan(n + 1);
        p.face(a, b, crown, colors[k], .85 + .15 * Math.cos(n + twist), 1.28);
        p.face(b, a, shade, colors[k], .79, .57);
      }
      for (let n = 0; n < 18; n++) {
        const t = rand() * tau,
          dist = (0.31 + rand() * 0.83) * size;
        const l = cx + Math.cos(t) * dist,
          v = cz + Math.sin(t) * dist;
        const b = cy + (.52 - (dist / size) * .58 + rand() * .16) * size * (pine ? .55 : 1);
        const dx = size * Math.cos(t), dz = size * Math.sin(t);
        p.face(
          [l - .3 * dx - .13 * dz, b + .11 * size, v - .3 * dz + .13 * dx],
          [l - .25 * dx + .13 * dz, b + .08 * size, v - .25 * dz - .13 * dx],
          [l + .12 * dx, b - .09 * size, v + .12 * dz],
          colors[Math.min(3, k + (n % 3 === 0 ? 1 : 0))],
          0.85 + rand() * 0.32,
          0.72,
        );
      }
    }
  }
}

function landscape(p: Brush, rand: () => number) {
  for (let layer = 0; layer < 4; layer++) {
    const r = 151 - layer * 28,
      phase = 2.4 * layer;
    const ridge = (i: number) => {
      const a = (i * tau) / 520;
      const wave =
        Math.sin(a * 9 + phase) * 0.035 +
        Math.sin(19 * a + phase) * 0.019 +
        Math.sin(a * 47 - phase) * 0.008 +
        Math.sin(a * 6 + phase) * 0.045;
      return point(Math.sin(a) * r, r * (0.146 - layer * 0.035 + wave * 0.72 + rand() * 0.011), -Math.cos(a) * r);
    };
    let a = ridge(0);
    for (let i = 1; i <= 520; i++) {
      const b = ridge(i);
      p.quad(a, b, [b[0], -0.81, b[2]], [a[0], -0.81, a[2]], [0x74a2b4, 0x5592a3, 0x33818a, 0x255655][layer]);
      if (layer >= 2 && b[1] > 0)
        for (let j = 0; j < 4; j++) {
          const x = a[0] + ((b[0] - a[0]) * j) / 4,
            z = a[2] + ((b[2] - a[2]) * j) / 4,
            y = a[1] + ((b[1] - a[1]) * j) / 4;
          p.face([x - 0.26, y - 0.66, z - 0.1], [x + 0.26, y - 0.66, z + 0.1], [x, y + rand() * 1.6, z], 0x215256);
        }
      a = b;
    }
  }
}

export function lakeside(kit: Kit) {
  const sky = lakeLight(kit),
    group = new T.Group(),
    caps = new T.Group(),
    mirrors = new T.Group();
  const rand = random(179),
    r = brush(),
    shore = brush(),
    garden = brush(),
    hills = brush(),
    upper = brush();
  group.add(sky.dome, caps, mirrors);
  const add = (p: Brush, parent: T.Group, zone?: Zone, mirror = true) => {
    const g = kit.geometry(p.geometry()),
      mesh = new T.Mesh(g, sky.matte);
    parent.add(mesh);
    if (zone) mesh.userData.zone = zone;
    if (mirror) {
      const copy = new T.Mesh(g, sky.reflection);
      copy.frustumCulled = false;
      copy.userData.cap = parent === caps;
      mirrors.add(copy);
    }
  };
  landscape(hills, rand);
  add(hills, group);
  for (const [x, z, w, d, h, s, zone] of [
    [0, -6.9, 3.8, 4.1, 4.05, 0, 'agents'],
    [-8.2, -1.1, 2.8, 3.9, 3.25, 1, 'library'],
    [8.2, -1.1, 2.8, 3.9, 3.25, 3, 'products'],
  ] as const) {
    const walls = brush(),
      tiles = brush();
    room(walls, tiles, x, z, w, d, h, s, !x);
    add(walls, group, zone);
    add(tiles, caps, zone);
  }
  // Garden floor, inset pool and the paved walk through the moon gate.
  for (const [x, z, w, d] of [
    [-7.5, 0, 9, 24],
    [7.5, 0, 9, 24],
    [0, -6, 6, 12],
    [0, 8.75, 6, 6.5],
  ])
    garden.box(x, -0.53, z, w, 1.06, d, 0x72814e);
  garden.box(0, -0.12, 2.75, 6, 0.12, 5.5, 0x388589);
  for (let i = 0; i < 54; i++) {
    const a = (tau * i) / 54,
      x = 2.94 * Math.cos(a),
      z = 2.75 + Math.sin(a) * 2.66;
    garden.stoneAt(x, 0, z, 0.28 + rand() * 0.36, 0.15 + rand() * 0.23, 0.41, stone, a);
    if (i % 3 === 0) garden.stoneAt(x * 0.81, -0.04, (z - 2.75) * 0.8 + 2.75, 0.24, 0.015, 0.21, 0x9bb463);
  }
  for (const { points, width } of GARDEN_PATHS) {
    const path = new T.CatmullRomCurve3(points.map(([x, z]) => new T.Vector3(x, 0, z)));
    const count = Math.ceil(path.getLength() / 0.58);
    for (let i = 0; i < count; i++) {
      const v = path.getPointAt(i / count);
      garden.stoneAt(
        v.x,
        0.009 + rand() * 0.008,
        v.z,
        width * 0.54,
        0.028,
        0.53,
        i % 2 ? 0xbeb69d : 0xaaa895,
        rand(),
      );
    }
  }
  for (const [x, z] of GALLERY_POSTS) garden.box(x, 1.25, z, 0.19, 2.5, 0.19, red);
  roof(upper, -7.14, 2.85, 5.25, 3.26, 2.43, 1);
  for (const x of [-11.1, 11.35]) garden.box(x, 0.58, 6.15, 0.18, 1.16, 6.2, 0xbeb8a4);
  for (const x of [-3.4, 3.4]) {
    for (const y of [0.19, 0.77]) garden.box(x, y, 9.9, 4, 0.095, 0.16, red);
    for (let i = -5; i <= 5; i++) garden.box(x + i * 0.38, 0.5, 9.9, 0.078, 0.58, 0.078, wood);
    for (const a of [-2, 0, 2]) {
      garden.box(x + a, 0.5, 9.9, 0.18, 1, 0.18, wood);
      garden.box(x + a, 1.04, 9.9, 0.23, 0.095, 0.23, trim);
    }
  }
  const m = MOON_GATE;
  const radius = 1.19,
    cy = 1.06;
  for (const s of [-1, 1]) {
    const edge = s < 0 ? m.left : m.right,
      start = m.x + s * radius;
    garden.box((edge + start) / 2, 1.23, m.z, Math.abs(edge - start), 2.46, 0.18, 0xe1d6bb);
    garden.box((edge + start) / 2, 0.12, m.z, Math.abs(edge - start), 0.24, 0.23, stone);
    const arch = (u: number, z: number): Point => [m.x + s * radius * Math.cos(u), cy + radius * Math.sin(u), z];
    for (let i = 0; i < 36; i++) {
      const a = -Math.PI / 2 + (Math.PI * i) / 36,
        b = a + Math.PI / 36;
      for (const z of [m.z - 0.09, m.z + 0.09]) {
        const c = arch(a, z),
          d = arch(b, z);
        garden.quad(c, d, [start, d[1], z], [start, c[1], z], 0xe1d6bb);
      }
      garden.quad(arch(a, m.z + 0.1), arch(b, m.z + 0.1), arch(b, m.z - 0.1), arch(a, m.z - 0.1), wood);
      for (const z of [m.z - 0.11, m.z + 0.11]) garden.twig(arch(a, z), arch(b, z), 0.072, 0.072, wood);
    }
  }
  garden.box(m.x, 2.345, m.z, radius * 2, 0.195, 0.18, 0xe1d6bb);
  garden.box(-1, 2.46, m.z, 9, 0.155, 0.42, ink);
  for (let i = 0; i < 59; i++) garden.box(-5.38 + i * 0.15, 2.56, m.z, 0.088, 0.08, 0.43, 0x37525a);
  for (const x of [-1.3, -4.3, 0, 2.85]) lantern(garden, x, 1.88, m.z + 0.3, 0.83);
  for (const [x, z, w, h, d] of [
    [-8.1, 5.2, 3, 0.52, 0.32],
    [1.7, 7, 2.2, 0.7, 0.27],
    [-8.8, 8, 1.6, 0.84, 0.4],
  ]) {
    garden.box(x, h / 2, z, w, h, d, wood);
  }
  // A stilted tea pavilion overlooks the lake.
  for (const x of [6.45, 11.15])
    for (const z of [6.16, 10.85]) {
      r.box(x, 1.64, z, 0.21, 3.29, 0.21, red);
      r.box(x, 0.3, z, 0.34, 0.6, 0.34, ink);
      lantern(r, x + (x < 7 ? 0.48 : -0.48), 2.47, z, 1.12);
    }
  r.box(8.8, .054, 8.5, 5.6, .108, 5.6, wood);
  floorboards(r, 8.8, .11, 8.5, 2.8, 2.8);
  roof(upper, 8.8, 3.52, 8.49, 3.48, 3.45, 1.98);
  add(r, group, 'terrace');
  add(upper, caps, 'terrace');
  // The walkable paths continue to the waterside steps and all four doors.
  for (let i = 0; i < 5; i++)
    garden.stoneAt(-1.94 + 0.51 * i, 0.01, 9.27 + 0.44 * i, 0.82, 0.033, 0.72, 0xafa998, i);
  // Glazed planter on a stepped stone foot.
  for (const [y, w, h, col] of [[.08,.88,.16,stone],[.27,.65,.26,ink],[.44,.91,.08,stone],[.63,1,.3,0x40605a],[.8,1.08,.065,trim],[.84,.93,.04,0x48432b]])
    garden.box(8.7, y, 4.48, w, h, w * .76, col);
  maple(garden, rand, 8.7, 4.48, 2.5, true, .84);
  for (let i = 0; i < 82; i++) {
    const x = rand() * 4.65 - 2.33,
      z = rand() * 4.4 + 0.56;
    garden.face([x, -0.055, z], [x + 0.21, -0.055, z], [x, -0.055, z + 0.036], 0x70b2a7);
  }
  add(garden, group);
  for (let i = 0; i < 168; i++) {
    const a = (i * tau) / 168,
      scale = 12.14 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))) + rand() * 0.67;
    const x = Math.cos(a) * scale,
      z = Math.sin(a) * scale;
    const size = 0.5 + rand() * 0.85;
    if (z > 11.5 && Math.abs(x) < 1.85) continue;
    shore.stoneAt(x, -0.46, z, size, size * 0.82, size * 0.92, [0x334c4c, 0x667366, 0x435959][i % 3], a);
    if (rand() > 0.36)
      shore.stoneAt(x, 0.01, z, size * 0.82, size * 0.5, size * 0.71, [0x52632f, 0x92a041, 0x2e543c][i % 3], a);
  }
  for (const [x, z, h, pine] of [
    [-11, 8.3, 6.65, 0],
    [13, -3.8, 7.6, 1],
    [-7.6, -9.5, 6.3, 1],
    [12, 4.75, 6.05, 0],
    [-12.6, -4.7, 6.55, 1],
    [7.15, -9.35, 6.35, 0],
    [1.65, 1.39, 4.6, 0],
    [-9, 12.3, 4.26, 1],
    [4.42, 12, 4.65, 1],
  ])
    maple(shore, rand, x, z, h, !!pine);
  // Weathered landing and a pair of lantern posts leading the eye to the house.
  for (let i = 0; i < 20; i++) {
    const z = 11.2 + i * 0.42;
    shore.box(0, -0.02 - i * 0.012, z, 3.35, 0.16, 0.406, i % 3 === 1 ? 0x986044 : 0x875238);
    if (i % 5 === 0)
      for (const x of [-1.54, 1.54]) {
        shore.box(x, -0.05, z, 0.2, 2.2, 0.2, wood);
        shore.box(x, 1.15, z, 0.31, 0.34, 0.31, paper);
        shore.box(x, 1.36, z, 0.39, 0.1, 0.39, ink);
      }
  }
  for (let i = 0; i < 9; i++) {
    const a = i * 2.39,
      x = Math.cos(a) * 31,
      z = Math.sin(a) * 31;
    if (z > 16) continue;
    shore.stoneAt(x, -0.9, z, 6, 2.2, 4, soft, a);
    maple(shore, rand, x, z, 4 + rand() * 5, true, 0.84);
  }
  for (let i = 0; i < 380; i++) {
    const x = rand() * 24 - 12,
      z = 10.92 + rand() * 1.56;
    if (Math.abs(x) < 1.84 || (x > 6.3 && x < 11.3)) continue;
    const h = 0.11 + rand() * 0.53;
    for (let j = 0; j < 5; j++) {
      const l = x + rand() * 0.5;
      shore.face(
        [l, 0, z],
        [l + 0.085, 0, z + 0.1],
        [l + rand() * 0.36 - 0.22, h * rand() + 0.17, z + 0.13],
        j % 2 ? 0x768934 : 0x9d9d41,
      );
    }
    if (i % 5 === 0) shore.stoneAt(x, h, z, 0.052, 0.054, 0.052, i % 2 ? lamp : paper);
  }
  for (let i = 0; i < 640; i++) {
    const x = rand() * 36 - 18,
      z = 11.5 + rand() * 12;
    const length = 0.19 + rand() * 0.92;
    if (Math.abs(x) < 1.95 && z < 20) continue;
    shore.face(
      [x, -0.78, z],
      [x + length, -0.78, z],
      [x + 0.12, -0.78, z + 0.09],
      i % 3 ? 0x5b9191 : 0xc8d9b8,
      0.85,
    );
  }
  add(shore, group);
  // Soft halos are camera-facing sprites in a single points batch.
  const halos: number[] = [];
  for (let i = 0; i < 20; i += 5) for (const x of [-1.54, 1.54]) halos.push(x, 1.15, 11.2 + 0.42 * i);
  for (const x of [-1.3, -4.3, 0, 2.85]) halos.push(x, 1.88, m.z + 0.32);
  for (const x of [6.93, 10.67]) for (const z of [6.16, 10.85]) halos.push(x, 2.47, z);
  for (const x of [-3.42, 3.42]) halos.push(x, 3.14, -2.39);
  for (const x of [-2.52, 2.52]) halos.push(x, 7.57, -3.95);
  const glows = kit.geometry(new T.BufferGeometry());
  glows.setAttribute('position', new T.Float32BufferAttribute(halos, 3));
  group.add(
    new T.Points(
      glows,
      kit.ownMaterial(
        new T.ShaderMaterial({
          uniforms: sky.uniforms,
          transparent: true,
          depthWrite: false,
          blending: T.AdditiveBlending,
          vertexShader: `
      void main(){
        vec4 v=modelViewMatrix*vec4(position,1.);
        v.z+=.28;
        gl_Position=projectionMatrix*v;
        gl_PointSize=clamp(2800./-v.z,1.,360.);
      }`,
          fragmentShader: `
      uniform float dusk;
      void main(){
        float r=length(gl_PointCoord-.5);
        gl_FragColor=vec4(1.,.52,.125,(.1+dusk*.84)*pow(max(0.,1.-r*2.),4.));
      }`,
        }),
      ),
    ),
  );

  const motes = new Float32Array(156 * 3);
  for (let i = 0; i < motes.length; i += 3) {
    motes[i] = rand() * 38 - 19;
    motes[i + 1] = rand() * 9;
    motes[i + 2] = rand() * 28 - 8;
  }
  const dust = kit.geometry(new T.BufferGeometry());
  dust.setAttribute('position', new T.BufferAttribute(motes, 3));
  const sparks = new T.Points(
    dust,
    kit.ownMaterial(
      new T.ShaderMaterial({
        uniforms: sky.uniforms,
        transparent: true,
        depthWrite: false,
        vertexShader: `
      uniform float seconds;
      void main(){
        vec3 p=position;
        p.x+=sin(seconds*.56+p.z)*.65;
        p.y=mod(p.y-seconds*.32+99.,9.);
        vec4 v=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*v;
        gl_PointSize=clamp(83./-v.z,1.,7.);
      }`,
        fragmentShader: `
      uniform float dusk;
      void main(){
        vec2 p=gl_PointCoord-.5;
        gl_FragColor=vec4(1.,.73+.14*dusk,.31,.85*(1.-smoothstep(.12,.5,length(p))));
      }`,
      }),
    ),
  );
  group.add(sparks);
  return {
    group,
    caps,
    mirrors,
    update(time: number, night: number, closed: boolean, far: boolean) {
      sky.uniforms.dusk.value = night;
      sky.uniforms.seconds.value = time;
      mirrors.visible = far;
      caps.visible = closed;
      for (const child of mirrors.children) child.visible = !child.userData.cap || closed;
    },
  };
}
