import { MathUtils, Vector3 } from 'three';
import { VIEWS, type Zone } from '../config';

export function courtyardView(zone: Zone, aspect: number) {
  const view = VIEWS[zone];
  const target = new Vector3(...view.target);
  const offset = new Vector3(...view.offset);
  if (zone === 'overview') {
    if (aspect < 1.06) target.set(0, 3.6, target.z);
    offset.multiplyScalar(MathUtils.clamp(1.32 / aspect, 1, 1.78));
  }
  return { target, position: target.clone().add(offset) };
}

// Start and finish almost vertically inside the open rooms. The extra easing on
// horizontal travel keeps the lens clear of the lintels even on a long approach.
export function sampleFlight(out: Vector3, from: Vector3, to: Vector3, time: number) {
  const t = MathUtils.smoothstep(time, 0, 1);
  const progress = MathUtils.smoothstep(t, 0, 1);
  const distance = Math.hypot(to.x - from.x, to.z - from.z);
  const clearance = MathUtils.smoothstep(distance, 3.5, 7);
  const peak = Math.min(15, 8 + distance * .45);
  const lift = Math.max(0, peak - (from.y + to.y) / 2) * clearance;
  out.lerpVectors(from, to, progress);
  out.y += 4 * t * (1 - t) * lift;
  return progress;
}
