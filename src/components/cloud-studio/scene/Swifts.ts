import * as T from 'three';
import type { Kit } from './kit';

// Three fork-tailed silhouettes in one dynamic mesh. Bank into the turn and
// fold the outer wing slightly on the upstroke, with long glides between beats.
export function swifts(kit: Kit) {
  const formation = [
    [0, 0, 0],
    [0.14, -1.3, -0.68],
    [0.23, 0.82, 0.34],
  ];
  const data = new Float32Array(formation.length * 10 * 3);
  const index: number[] = [];
  formation.forEach((_, i) => {
    const base = i * 10;
    for (const vertex of [0, 1, 4, 1, 2, 4, 0, 4, 3, 0, 3, 5, 0, 5, 7, 5, 6, 7, 3, 4, 8, 3, 5, 9])
      index.push(base + vertex);
  });
  const geometry = kit.geometry(new T.BufferGeometry());
  const positions = new T.BufferAttribute(data, 3).setUsage(T.DynamicDrawUsage);
  geometry.setAttribute('position', positions);
  geometry.setIndex(index);
  geometry.boundingSphere = new T.Sphere(new T.Vector3(0, 7, 0), 25);
  const ink = kit.ownMaterial(
    new T.MeshBasicMaterial({ color: '#18334a', fog: false, side: T.DoubleSide, transparent: true, depthWrite: false }),
  );
  const flock = new T.Mesh(geometry, ink);
  flock.userData.decorative = true;
  flock.name = 'Swifts';
  function update(time: number, night: number) {
    ink.opacity = 0.9 * (1 - night);
    flock.visible = ink.opacity > 0.035;
    if (!flock.visible) return;
    for (let i = 0; i < formation.length; i++) {
      const [delay, drift, level] = formation[i];
      const angle = time * 0.205 + 2.74 - delay;
      const radius = 17.4 + drift + Math.sin(angle * 2) * 1.15;
      const x = Math.cos(angle),
        z = Math.sin(angle);
      const y = 6.9 + level + 1.26 * Math.cos(angle * 3);
      const phase = time * 1.83 + i * 2;
      const beat = Math.max(0, Math.sin(phase)) * Math.sin(time * 21 + i);
      const bank = 0.3 + Math.sin(angle * 3) * 0.26;
      const cos = Math.cos(bank),
        sin = Math.sin(bank);
      function vertex(id: number, across: number, up: number, forward: number) {
        const r = radius + across * cos - up * sin;
        positions.setXYZ(i * 10 + id, r * x - forward * z, y + up * cos + across * sin, r * z + forward * x);
      }
      vertex(0, 0, 0, 0.32);
      vertex(3, 0, 0, -0.19);
      for (const side of [-1, 1]) {
        const left = side < 0;
        vertex(left ? 1 : 7, side * 0.36, beat * 0.14, 0.2);
        vertex(left ? 2 : 6, side * (0.83 - 0.13 * Math.abs(beat)), 0.06 + beat * 0.48, -0.18);
        vertex(left ? 4 : 5, side * 0.105, 0, -0.05);
        vertex(left ? 8 : 9, side * 0.13, 0.04, -0.4);
      }
    }
    positions.needsUpdate = true;
  }
  update(0, 0);
  return { flock, update };
}
