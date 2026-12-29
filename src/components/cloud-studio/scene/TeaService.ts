import * as T from 'three';
import { Kit, random } from './kit';

export type TeaState = 'empty' | 'pouring' | 'served';
export const TEA_POUR_SECONDS = 4;

/** A small, self-contained tea ritual. Every mesh and texture is generated here. */
export function TeaService(k: Kit) {
  const group = new T.Group(); group.name = 'TeaService';
  const fixed = new T.Group(); group.add(fixed);
  const m = k.palette, rand = random(846);
  const tray = k.material('#393b32', .76), glaze = k.material('#3d352d', .3);
  glaze.map = k.texture((ctx, size) => {
    ctx.fillStyle = '#403b31'; ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 850; i++) {
      ctx.fillStyle = i % 2 ? '#aa8c5466' : '#d2b67b66';
      ctx.fillRect(rand() * size, rand() * size, .6 + rand(), 1 + rand() * 7);
    }
  });
  const profile = (points: number[][]) => k.geometry(new T.LatheGeometry(points.map(([x, y]) => new T.Vector2(x, y)), 32));
  k.mesh(fixed, profile([[0, 0], [.43, 0], [.47, .015], [.47, .035], [.455, .04], [.445, .025], [0, .025]]), tray, [0, 0, 0]);
  const bowl = profile([[.035, 0], [.047, .014], [.082, .04], [.112, .085], [.108, .09], [.103, .083], [.073, .041], [.033, .022], [0, .022]]);
  const visitor = new T.Vector3(-.25, .029, .14);
  for (const [x, z] of [[visitor.x, visitor.z], [.16, .2]]) k.mesh(fixed, bowl, glaze, [x, .029, z]);
  const tea = k.ownMaterial(new T.MeshPhysicalMaterial({ color: '#88713c', roughness: .19, metalness: 0, clearcoat: .6, clearcoatRoughness: .18, fog: false }));
  const surface = k.geometry(new T.CircleGeometry(.092, 32));
  const water = k.mesh(group, surface, tea, [-.25, .096, .14]);
  water.name = 'TeaWaterVisitor'; water.rotation.x = -Math.PI / 2; water.castShadow = false;
  const hostWater = k.mesh(fixed, surface, tea, [.16, .096, .2]); hostWater.rotation.x = -Math.PI / 2; hostWater.castShadow = false;

  const home = new T.Vector3(.18, .028, -.21);
  const ewer = new T.Group(); ewer.name = 'TeaEwer'; ewer.position.copy(home); group.add(ewer);
  k.mesh(ewer, profile([[.055, 0], [.068, .02], [.103, .09], [.095, .18], [.044, .235], [.034, .3], [.048, .31], [.043, .322], [.029, .319], [.026, .299], [.028, .246]]), m.ceramic, [0, 0, 0]);
  const spout = new T.CatmullRomCurve3([new T.Vector3(-.075, .12, 0), new T.Vector3(-.15, .18, 0), new T.Vector3(-.19, .275, 0), new T.Vector3(-.205, .29, 0)]);
  k.mesh(ewer, k.geometry(new T.TubeGeometry(spout, 18, .022, 8, false)), m.ceramic, [0, 0, 0]);
  k.mesh(ewer, k.geometry(new T.TorusGeometry(.083, .012, 8, 28)), m.ceramic, [.091, .16, 0], [.7, 1.2, 1]);
  k.mesh(ewer, profile([[0, 0], [.051, 0], [.047, .017], [.025, .027], [.012, .041], [0, .044]]), m.ceramic, [0, .313, 0]);
  k.batch(ewer);

  const bamboo = k.material('#b9a47c', .9);
  k.rod(fixed, [-.27, .038, -.23], [-.19, .212, -.2], .016, bamboo);
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * Math.PI * 2;
    const curve = new T.CatmullRomCurve3([new T.Vector3(-.27, .042, -.23), new T.Vector3(-.3 + Math.cos(a) * .04, .062, -.25 + Math.sin(a) * .04), new T.Vector3(-.25 + Math.cos(a) * .043, .132, -.22 + Math.sin(a) * .043), new T.Vector3(-.215, .162, -.21)]);
    k.mesh(fixed, k.geometry(new T.TubeGeometry(curve, 10, .0025, 4, false)), bamboo, [0, 0, 0]);
  }
  k.rod(fixed, [-.07, .042, .29], [.14, .042, .31], .009, bamboo);
  k.mesh(fixed, profile([[0, 0], [.055, 0], [.07, .035], [.055, .065], [.06, .071], [.05, .079], [0, .081]]), m.brass, [.31, .034, -.07]);
  k.batch(fixed);

  const streamMaterial = k.ownMaterial(new T.MeshPhysicalMaterial({ color: '#c7b47a', roughness: .12, transparent: true, opacity: .8, depthWrite: false, clearcoat: 1, fog: false }));
  const stream = k.mesh(group, k.geometry(new T.CylinderGeometry(.006, .005, 1, 8, 1, true)), streamMaterial, [0, 0, 0]);
  stream.name = 'TeaPourStream'; stream.visible = false; stream.castShadow = stream.receiveShadow = false;
  const mistMap = k.texture((ctx, size) => {
    const mist = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    mist.addColorStop(0, '#f1ecdc80'); mist.addColorStop(.36, '#ece7d540'); mist.addColorStop(1, '#eee8d000');
    ctx.fillStyle = mist; ctx.fillRect(0, 0, size, size);
  }, 64);
  const mistGeometry = k.geometry(new T.BufferGeometry());
  const mistPosition = new T.Float32BufferAttribute(new Float32Array(18 * 3), 3); mistPosition.setUsage(T.DynamicDrawUsage); mistGeometry.setAttribute('position', mistPosition);
  const mistMaterial = k.ownMaterial(new T.PointsMaterial({ color: '#f2eee0', map: mistMap, size: .075, transparent: true, opacity: .5, depthWrite: false, fog: false }));
  const mist = new T.Points(mistGeometry, mistMaterial); mist.name = 'TeaSteam'; mist.visible = false; mist.frustumCulled = false; group.add(mist);

  const tip = new T.Vector3(-.205, .29, 0), up = new T.Vector3(0, 1, 0), start = new T.Vector3(), end = new T.Vector3(), direction = new T.Vector3();
  const lifted = new T.Vector3(visitor.x - tip.x, .32, visitor.z);
  let state: TeaState = 'empty', timer = 0, fill = 0;
  const ease = (value: number) => { const t = T.MathUtils.clamp(value, 0, 1); return t * t * (3 - 2 * t); };

  function pose() {
    let tilt = 0;
    if (timer < .65) ewer.position.lerpVectors(home, lifted, ease(timer / .65));
    else if (timer < 3.4) {
      tilt = .95 * (timer < 1.15 ? ease((timer - .65) / .5) : timer < 2.9 ? 1 : 1 - ease((timer - 2.9) / .5));
      // Keep the spout above the bowl during the tilt, so water falls into it.
      ewer.position.set(visitor.x - (tip.x * Math.cos(tilt) - tip.y * Math.sin(tilt)), lifted.y, visitor.z);
    } else ewer.position.lerpVectors(lifted, home, ease((timer - 3.4) / .6));
    ewer.rotation.z = tilt;
    water.visible = fill > .0001; water.position.y = .055 + fill * .041; water.scale.setScalar(.3 + .7 * fill);
    water.userData.fill = fill;
    stream.visible = state === 'pouring' && timer >= 1.15 && timer < 2.9;
    if (stream.visible) {
      start.copy(tip).applyEuler(ewer.rotation).add(ewer.position);
      end.set(visitor.x, water.position.y + .001, visitor.z); direction.copy(start).sub(end);
      stream.position.copy(start).add(end).multiplyScalar(.5); stream.scale.set(1, direction.length(), 1);
      stream.quaternion.setFromUnitVectors(up, direction.normalize());
    }
    group.userData.teaState = state;
  }
  pose();
  return {
    group,
    get teaState(): TeaState { return state; },
    pourTea() { if (state !== 'empty') return; state = 'pouring'; timer = 0; pose(); },
    resetTea() { state = 'empty'; timer = 0; fill = 0; pose(); mist.visible = false; },
    update(time: number, dt = 1 / 60, immediate = false) {
      const wasPouring = state === 'pouring';
      if (wasPouring) {
        timer = immediate ? TEA_POUR_SECONDS : Math.min(TEA_POUR_SECONDS, timer + Math.max(0, dt));
        fill = T.MathUtils.clamp((timer - 1.15) / 1.75, 0, 1);
        if (timer >= TEA_POUR_SECONDS) state = 'served';
        pose();
      }
      mist.visible = fill > .1;
      mistMaterial.opacity = .5 * fill;
      for (let i = 0; i < mistPosition.count; i++) {
        const t = (i / mistPosition.count + time * .22) % 1, lane = i % 3;
        mistPosition.setXYZ(i, visitor.x + Math.sin(t * 7 + lane * 2.1) * (.01 + t * .023), water.position.y + .025 + t * .27, visitor.z + Math.cos(t * 5 + lane) * .012);
      }
      mistPosition.needsUpdate = true;
      return wasPouring;
    },
  };
}
