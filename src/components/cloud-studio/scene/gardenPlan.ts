import * as T from 'three';

/** The pond cut and its banks must share this exact sampled outline (local XY = world X/-Z). */
export const POND_POINTS = [[-2.54, 1.01], [-1.96, .21], [-.63, .13], [.41, .55], [.81, 1.45], [1.55, 2.05], [2.58, 2.24], [2.81, 3.19], [2.39, 4.21], [1.26, 5.11], [-.07, 5.29], [-1.52, 4.96], [-2.59, 4.14], [-2.67, 2.7]] as const;
export const POND_WATER_LEVEL = -.055;
export const POND_BOTTOM_LEVEL = -.43;

export function pondOutline() {
  const curve = new T.CatmullRomCurve3(POND_POINTS.map(([x, z]) => new T.Vector3(x, 0, z)), true, 'centripetal');
  return curve.getPoints(80).map(p => new T.Vector2(p.x, -p.z));
}

/** Shared plan of the garden walks and the walls which reveal the next view. */
export const GARDEN_PLOT = [-2.85, 3, -.1, 5.55] as const;
export const MOON_GATE = { x: -2.75, z: 7.45, left: -5.4, right: 3.4, gap: .875 } as const;
export const GALLERY_POSTS = [
  [-9.6,5.2],[-7.4,5.2],[-5.9,5.2],[-9.6,6.8],[-7.4,6.8],[-4.5,6.8],[-5.9,3.3],[-4.5,3.3],
] as const;
export const GARDEN_PATHS = [
  { width: 1.35, points: [[0,10.9],[0,9.05],[-1.5,8.85],[-2.85,9.0],[-2.75,7.45],[-3.1,6.5],[-4.1,5.6],[-3.9,3.2],[-4.1,.8],[-4.1,-1.4],[0,-1.4],[0,-2.8]] },
  { width: 1.3, points: [[-3.1,6.5],[-.8,6.35],[1.6,6.45],[4.1,6.4],[6.6,6.9],[7.5,6.9]] },
  { width: 1.3, points: [[4.1,6.4],[4.25,4.8],[3.95,2.8],[4.1,.8],[4.1,-1.4],[0,-1.4]] },
  { width: 1.4, points: [[-5.4,.8],[-4.1,.8]] },
  { width: 1.4, points: [[4.1,.8],[5.4,.8]] },
  { width: 1.45, points: [[-3.1,6.5],[-5.2,6],[-9.6,6]] },
  { width: 1.45, points: [[-5.2,6],[-5.2,4.2],[-4.1,4.2]] },
] as const;
