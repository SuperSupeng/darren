import { COURT_GARDEN, PLACEMENT, ROOMS } from './layout';
import { GALLERY_POSTS, MOON_GATE } from './gardenPlan';

/** Ground plan shared by keyboard and touch walking. Units are metres. */
export const PLAYER_RADIUS = .22;
export const WALK_SPEED = 2.4;
export type Footprint = readonly [number, number, number, number]; // minX, maxX, minZ, maxZ
const moved = (bounds: Footprint[], offset: readonly [number,number]): Footprint[] => bounds.map(([x1,x2,z1,z2]) => [x1+offset[0],x2+offset[0],z1+offset[1],z2+offset[1]]);
const walls = (): Footprint[] => {
  const r: Footprint[] = [], t = .09;
  const [wx1,wx2,wz1,wz2] = ROOMS.work;
  r.push([wx1-t,wx2+t,wz1-.02,wz1+.16],[wx1-t,wx1+t,wz1,wz2],[wx2-t,wx2+t,wz1,wz2],
    [wx1,-1.2,wz2-t,wz2+t],[1.2,wx2,wz2-t,wz2+t]);
  for(const name of ['library','products'] as const) {
    const [x1,x2,z1,z2] = ROOMS[name], inner = name === 'library' ? x2 : x1, outer = name === 'library' ? x1 : x2;
    r.push([x1,x2,z1-.02,z1+.16],[x1,x2,z2-t,z2+t],[outer-t,outer+t,z1,z2],
      [inner-t,inner+t,z1,-.2],[inner-t,inner+t,1.8,z2]);
  }
  return r;
};
export const OBSTACLES: Footprint[] = [
  ...walls(), COURT_GARDEN,
  [MOON_GATE.left,MOON_GATE.x-MOON_GATE.gap,MOON_GATE.z-.12,MOON_GATE.z+.12],
  [MOON_GATE.x+MOON_GATE.gap,MOON_GATE.right,MOON_GATE.z-.12,MOON_GATE.z+.12],
  [-11.22,-10.98,3.3,9.3],
  [11.235,11.465,2.95,8.45],
  ...GALLERY_POSTS.map(([x,z])=>[x-.095,x+.095,z-.095,z+.095] as Footprint),
  [-9.59,-6.51,5.02,5.38],
  [-8.67,-7.88,7.68,8.3],[-9.57,-8.65,8.04,8.46],
  [.62,2.85,6.84,7.14],
  [-4.74,-4.3,-8.45,-5.95],
  ...[-5.2,5.2].flatMap(x=>[-4.65,-1.4,2.55].map(z=>[x-.085,x+.085,z-.085,z+.085] as Footprint)),
  [-5.4,-1.4,9.81,9.99],[1.4,5.4,9.81,9.99],
  ...moved([[-2.65,1.05,-.25,1.55],[-2,-1.3,1.25,1.95],[-.45,.45,-.99,-.11],[-.975,1.475,-4.575,-4.025]],PLACEMENT.work),
  ...moved([[-5.9,-3.4,-3.2,-1.8],[-5.05,-4.15,-1.7,-.8],[-6.2,-5.2,-1.15,1.65],[-4.47,-3.13,.38,1.72],[-4.2,-3.4,-.4,.4],[-4.2,-3.4,1.7,2.5]],PLACEMENT.library),
  ...moved([[1.4,4.9,-3.25,-1.65],[3.1,5.05,-4.35,-3.7]],PLACEMENT.products),
  ...moved([[5.16,7.64,-2.54,-.06],[5.24,6.13,1.63,2.54],[7.12,8.07,1.5,3.9],[5.75,6.85,2.65,3.75],[5.04,5.2,4.17,4.33],[8.04,8.25,.2,4.4],[7.89,8.27,4.16,4.54]],PLACEMENT.tea),
];

export function canStand(x: number, z: number, radius = PLAYER_RADIUS) {
  // A continuous level courtyard connects the separate rooms and pavilion.
  if (x < -11.7+radius || x > 11.7-radius || z < -11.7+radius || z > 11.1-radius) return false;
  return !OBSTACLES.some(([minX, maxX, minZ, maxZ]) => {
    const nearestX = Math.max(minX, Math.min(maxX, x)), nearestZ = Math.max(minZ, Math.min(maxZ, z));
    return (x - nearestX) ** 2 + (z - nearestZ) ** 2 < radius ** 2;
  });
}

/** Substeps prevent walking through thin walls, even after a delayed frame. */
export function moveOnFloor(x: number, z: number, dx: number, dz: number) {
  const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / (PLAYER_RADIUS / 2)));
  for (let i = 0; i < steps; i++) {
    if (canStand(x + dx / steps, z)) x += dx / steps;
    if (canStand(x, z + dz / steps)) z += dz / steps;
  }
  return { x, z };
}
