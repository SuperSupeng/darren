import * as T from 'three';
import { MarchingCubes } from 'three/addons/objects/MarchingCubes.js';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { Kit, random } from './kit';
import type { Point } from '../config';

type RockResources = { geometry: T.BufferGeometry; material: T.MeshStandardMaterial };
const resourceKey: unique symbol = Symbol('garden-rock-resources');
type RockKit = Kit & { [resourceKey]?: RockResources };
type RockSection = readonly [number,number,number,number,number]; // y, x, z, half-width, half-depth
const MAIN_RIDGE: RockSection[] = [
  [0,-.09,.025,.22,.18],[.24,-.1,-.01,.31,.25],[.55,-.18,0,.235,.22],
  [.92,-.28,-.01,.205,.24],[1.24,-.34,-.015,.24,.22],
  [1.53,-.33,.015,.245,.22],[1.75,-.41,.02,.17,.165],
  [1.91,-.47,.025,.08,.12],[2.02,-.46,.04,.035,.065],
];
const SIDE_RIDGE: RockSection[] = [
  [0,.19,.01,.23,.18],[.25,.28,.02,.29,.25],[.52,.39,.02,.205,.215],
  [.77,.34,0,.19,.20],[.99,.14,-.01,.18,.20],[1.17,-.1,0,.14,.17],
];
const ROCK_FACES=Array.from({length:7},(_,i)=>({x:Math.cos(i*Math.PI*2/7+.13),z:Math.sin(i*Math.PI*2/7+.13),phase:i*2.1}));
const ROCK_PORES=[[-.33,.34,.21,.115,.10,.13],[-.46,1.13,-.21,.12,.19,.12],[.37,.62,.20,.11,.075,.11],[-.25,1.68,.17,.09,.12,.10],[-.43,1.83,.12,.055,.095,.06],[.25,.19,.18,.095,.12,.075]];

function smoothUnion(a: number, b: number, width: number) {
  const h = Math.max(width - Math.abs(a - b), 0) / width;
  return Math.min(a, b) - h * h * width * .25;
}

function ellipsoid(x: number, y: number, z: number, rx: number, ry: number, rz: number) {
  const a = Math.hypot(x / rx, y / ry, z / rz);
  const b = Math.hypot(x / (rx * rx), y / (ry * ry), z / (rz * rz));
  return b > .00001 ? a * (a - 1) / b : -Math.min(rx, ry, rz);
}

/** Unequal fracture faces continue into the opening, rather than a rounded drilled rim. */
function tunnel(u: number, v: number, along: number, rx: number, ry: number, seed: number) {
  let distance=-Infinity;
  for(let face=0;face<6;face++){
    const angle=face*Math.PI/3+seed*.19+along*.24;
    const boundary=.9+.095*Math.sin(face*2.3+seed)+.085*Math.sin(along*8+face*.65);
    distance=Math.max(distance,u/rx*Math.cos(angle)+v/ry*Math.sin(angle)-boundary);
  }
  return distance*Math.min(rx,ry);
}

/** Unequal polygonal cross sections define each continuous ridge before erosion. */
function ridgeDistance(x:number,y:number,z:number,sections:RockSection[]){
  let low=sections[0],high=sections[1];
  for(let n=0;n<sections.length-1;n++)if(y>=sections[n][0]){low=sections[n];high=sections[n+1];}
  const t=T.MathUtils.clamp((y-low[0])/(high[0]-low[0]),0,1);
  const cx=T.MathUtils.lerp(low[1],high[1],t),cz=T.MathUtils.lerp(low[2],high[2],t);
  const rx=T.MathUtils.lerp(low[3],high[3],t),rz=T.MathUtils.lerp(low[4],high[4],t);
  let distance=Math.max(sections[0][0]+.065*Math.sin(x*8-z*5)+.055*z-y,y-sections[sections.length-1][0]);
  for(const face of ROCK_FACES){
    const turn=.055*Math.sin(y*3.2+face.phase*.15), cosine=Math.cos(turn),sine=Math.sin(turn);
    const facet=(x-cx)/rx*(face.x*cosine-face.z*sine)+(z-cz)/rz*(face.z*cosine+face.x*sine)
      -(.95+.055*Math.sin(face.phase+y*3.1));
    distance=Math.max(distance,facet*Math.min(rx,rz));
  }
  return distance;
}

function localFracture(plane:number,y:number,low:number,high:number){
  return plane-Math.max(0,low-y,y-high)*3;
}

/** A rising main ridge and a low returning buttress surround one oblique opening. */
function rockDistance(x: number, y: number, z: number) {
  const px=x+.012*Math.sin(y*5+z*4),pz=z+.018*Math.sin(y*4-x*3);
  let d=smoothUnion(ridgeDistance(px,y,pz,MAIN_RIDGE),ridgeDistance(px,y,pz,SIDE_RIDGE),.028);
  // The shoulder, main flank, diagonal arch and buried root expose different
  // fracture planes. Their real edges survive the later restrained erosion.
  d=Math.max(d,localFracture((pz+.60*(px+.34)+.22*(y-1.5)-.145)*.83,y,1.3,1.68));
  d=Math.max(d,localFracture((-px+.35*pz+.18*(y-1.05)-.48)*.93,y,.76,1.28));
  d=Math.max(d,localFracture((pz+.35*px+.20*(y-.9)-.17)*.93,y,.7,1.15));
  d=Math.max(d,localFracture((pz+.18*px-.18)*.98,y,.02,.31));
  // The low opening belongs to the arch between two unequal supporting ridges.
  // A smaller side-facing fissure follows the main peak, never a vertical row of eyes.
  const opening=tunnel(px-.045+(y-.56)*.28+pz*.16,y-.56-pz*.12,pz,.17,.245,.7);
  const sideFissure=tunnel(pz+.018+(y-1.48)*.3,y-1.48+px*.12,px,.058,.145,2.7);
  d=-smoothUnion(-d,opening,.012);
  d=-smoothUnion(-d,sideFissure,.007);

  // A few vertical folds and oblique fracture faces explain the surface at the
  // original viewing distance. There are no equal-height horizontal waist cuts.
  const frontFold=Math.max(.085+Math.abs(px+.27+(y-1.25)*.16)*.95-pz,.73-y,y-1.82);
  const backFold=Math.max(.09+Math.abs(px+.35-(y-1.05)*.13)*1.2+pz,.47-y,y-1.69);
  const sideFold=Math.max(.065+Math.abs(y-.51+px*.43)*1.2-pz,Math.abs(px-.37)-.21);
  d=-smoothUnion(-d,frontFold,.006);d=-smoothUnion(-d,backFold,.005);d=-smoothUnion(-d,sideFold,.006);
  const outerNotch=ellipsoid(px+.53,y-1.22,pz-.05,.13,.18,.27);
  const buttressNotch=ellipsoid(px-.51,y-.83,pz+.025,.15,.11,.27);
  d=-smoothUnion(-d,outerNotch,.01);d=-smoothUnion(-d,buttressNotch,.01);
  for(const [cx,cy,cz,rx,ry,rz] of ROCK_PORES)d=-smoothUnion(-d,ellipsoid(px-cx,y-cy,pz-cz,rx,ry,rz),.007);
  // Secondary, unequal flutes follow the main stone's vertical grain. They end
  // inside the mass, leaving substantial rims rather than a regular lattice.
  const upperFlute=Math.max(.095+Math.abs(px+.39+(y-1.55)*.38)*1.8-pz,1.33-y,y-1.86);
  const rootFlute=Math.max(.105+Math.abs(px+.11+(y-.3)*.6)*1.6-pz,.07-y,y-.47);
  d=-smoothUnion(-d,upperFlute,.012);d=-smoothUnion(-d,rootFlute,.009);
  // Small irregular erosion is subordinate to the directional mass and cuts.
  d+=.010*Math.sin(px*19+y*8+pz*11)*Math.sin(pz*23-y*13)
    +.005*Math.sin(px*31-pz*17+y*19);
  return d;
}

function resources(k: RockKit): RockResources {
  if (k[resourceKey]) return k[resourceKey];
  const rand = random(83149);
  const grain = k.texture((ctx, size) => {
    ctx.fillStyle = '#e4e3e0'; ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 17500; i++) {
      const level = Math.floor(178 + rand() * 69);
      ctx.fillStyle = `rgb(${level},${level},${level})`;
      ctx.fillRect(rand() * size, rand() * size, .45 + rand() * 1.2, .45 + rand() * 1.2);
    }
    for (let i = 0; i < 80; i++) {
      const x = rand() * size, y = rand() * size;
      ctx.strokeStyle = '#92928b30'; ctx.lineWidth = .5 + rand() * .7;
      ctx.beginPath(); ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + rand() * 8, y + rand() * 5, x + 3 + rand() * 8, y + 3 + rand() * 9); ctx.stroke();
    }
  }, 256);
  grain.wrapS = grain.wrapT = T.RepeatWrapping;
  const material = k.material('#7b858a', .96); material.map = grain;
  material.bumpMap = grain; material.bumpScale = .012; material.vertexColors = true;

  // The field is temporary. Only a tightly trimmed static geometry is retained.
  const resolution = 88, maxTriangles = 65000;
  const field = new MarchingCubes(resolution, material, false, false, maxTriangles);
  field.isolation = 0;
  for (let z = 0; z < resolution; z++) {
    const pz = (z / resolution * 2 - 1) * .7;
    for (let y = 0; y < resolution; y++) {
      const py = (y / resolution * 2 - 1) * 1.15 + .95;
      for (let x = 0; x < resolution; x++) {
        const px = (x / resolution * 2 - 1) * .85;
        field.field[x + y * resolution + z * resolution * resolution] = -rockDistance(px, py, pz);
      }
    }
  }
  field.update();
  if (field.count > maxTriangles * 3) throw new Error('Garden rock exceeded its geometry budget.');
  const geometry = k.geometry(new T.BufferGeometry());
  geometry.setAttribute('position', new T.BufferAttribute(field.positionArray.slice(0, field.count * 3), 3));
  geometry.setAttribute('normal', new T.BufferAttribute(field.normalArray.slice(0, field.count * 3), 3));
  geometry.scale(.85, 1.15, .7); geometry.translate(0, .95, 0);
  field.geometry.dispose();

  geometry.computeBoundingBox();
  const bounds = geometry.boundingBox!, height = bounds.max.y - bounds.min.y, bottom = bounds.min.y;
  const normalization = 1.87 / height;
  geometry.translate(0, -bounds.min.y, 0); geometry.scale(normalization * 1.16, normalization, normalization * 1.16);
  const p = geometry.getAttribute('position'), n = geometry.getAttribute('normal');
  const colors = new Float32Array(p.count * 3), uv = new Float32Array(p.count * 2);
  const base = new T.Color(), normal = new T.Vector3();
  // Reuse the sampled field for inexpensive baked crevice shading; no extra draw
  // call, screen-space effect, or lighting-dependent texture is required.
  const sampleDistance = (x: number, y: number, z: number) => {
    const fx = T.MathUtils.clamp((x / 1.7 + .5) * resolution, 0, resolution - 1.001);
    const fy = T.MathUtils.clamp(((y - .95) / 2.3 + .5) * resolution, 0, resolution - 1.001);
    const fz = T.MathUtils.clamp((z / 1.4 + .5) * resolution, 0, resolution - 1.001);
    const ix = Math.floor(fx), iy = Math.floor(fy), iz = Math.floor(fz), tx = fx - ix, ty = fy - iy, tz = fz - iz;
    const index = ix + iy * resolution + iz * resolution * resolution;
    const row = (offset: number) => T.MathUtils.lerp(field.field[index + offset], field.field[index + offset + 1], tx);
    const front = T.MathUtils.lerp(row(0), row(resolution), ty);
    const back = T.MathUtils.lerp(row(resolution * resolution), row(resolution * resolution + resolution), ty);
    return -T.MathUtils.lerp(front, back, tz);
  };
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const mottling = .045 * Math.sin(x * 15 + y * 8 + z * 11) * Math.sin(z * 19 - y * 7);
    const wetLine = .245 + Math.sin(x * 17 + z * 8) * .024 + Math.sin(z * 22 - x * 9) * .014;
    const foot = .56 + .44 * T.MathUtils.smoothstep(y, wetLine - .025, wetLine + .065);
    const originalX = x / (normalization * 1.16), originalY = y / normalization + bottom, originalZ = z / (normalization * 1.16);
    normal.set(n.getX(i) * 1.16, n.getY(i), n.getZ(i) * 1.16).normalize();
    let occlusion = 0;
    for (const distance of [.055, .13, .23]) {
      const free = sampleDistance(originalX + normal.x * distance, originalY + normal.y * distance, originalZ + normal.z * distance);
      occlusion += Math.max(0, distance - free) / distance * .22;
    }
    const crevice = 1 - Math.min(.48, occlusion);
    const tone = foot * crevice * (.95 + mottling);
    base.setRGB(tone * .98, tone, tone * 1.015); colors.set([base.r, base.g, base.b], i * 3);
    uv[i * 2] = Math.atan2(z * 1.4, x) / (Math.PI * 2) * 3;
    uv[i * 2 + 1] = y * 3.2;
  }
  geometry.setAttribute('color', new T.BufferAttribute(colors, 3));
  geometry.setAttribute('uv', new T.BufferAttribute(uv, 2));
  // Preserve the carved shoulders and interior folds while smoothing genuinely
  // continuous faces; averaging every corner made the stone read as soft clay.
  toCreasedNormals(geometry,.39);
  geometry.normalizeNormals(); geometry.computeBoundingBox(); geometry.computeBoundingSphere();
  return k[resourceKey] = { geometry, material };
}

/** Geometry and materials are owned and shared by this Kit, never across scenes. */
export function gardenRock(k: Kit, parent: T.Group, at: Point, scale = 1, angle = 0) {
  const { geometry, material } = resources(k);
  const rock = k.mesh(parent, geometry, material, at, [scale, scale, scale]);
  rock.name = 'PorousGardenRock'; rock.rotation.y = angle;
  return rock;
}
