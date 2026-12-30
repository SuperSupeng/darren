import * as T from 'three';
import type { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { ACTIVITIES, INITIAL_VISIT, type ActivityId, type ActivityCommand, type VisitState } from '../activities';
import { LIMITS, type Zone } from '../config';
import { sampleFlight } from './cameraFlight';
import type { Kit } from './kit';
import type { FirstPerson } from './FirstPerson';
import type { Terrace } from './Terrace';
import type { Library } from './Library';
import type { ProductLab } from './ProductLab';

type Props = { tea: ReturnType<typeof Terrace>; book: ReturnType<typeof Library>; model: ReturnType<typeof ProductLab> };
type Options = { walk: () => boolean; reduced: () => boolean; zone: () => Zone; select: (zone: Zone) => void; visible: (at: T.Vector3) => boolean; notify: (state: VisitState) => void; request: () => void };

/** Object actions own their temporary camera, and always return the visitor to their saved position. */
export function VisitController(k: Kit, camera: T.PerspectiveCamera, controls: OrbitControls, walking: ReturnType<typeof FirstPerson>, props: Props, options: Options) {
  const group = new T.Group(); group.name = 'VisitAffordances'; group.userData.decorative = true;
  const state: VisitState = { ...INITIAL_VISIT };
  let lastState = '', disposed = false;
  let saved: { position: T.Vector3; quaternion: T.Quaternion; target: T.Vector3; fov: number; zone: Zone } | null = null;
  let blend: { from: T.Vector3; to: T.Vector3; q0: T.Quaternion; q1: T.Quaternion; f0: number; f1: number; time: number; done: () => void } | null = null;
  const markerGeometry = k.geometry(new T.RingGeometry(.034, .046, 24));
  const material = k.ownMaterial(new T.MeshBasicMaterial({ color: '#eedbb0', transparent: true, opacity: .9, depthWrite: false, fog: false }));
  const markers = Object.entries(ACTIVITIES).map(([id, item]) => {
    const marker = k.mesh(group, markerGeometry, material, [item.anchor[0], item.anchor[1] + .18, item.anchor[2]]);
    marker.name = `VisitMarker_${id}`; marker.castShadow = marker.receiveShadow = false; marker.userData.decorative = true;
    return { id: id as ActivityId, marker, anchor: new T.Vector3(...item.anchor) };
  });
  const direction = new T.Vector3(), delta = new T.Vector3(), lookCamera = camera.clone();
  function publish() {
    state.tea = props.tea.teaState; state.page = props.book.bookPage; state.exploded = props.model.exploded; state.angle = props.model.modelAngle;
    state.busy = !!blend || state.tea === 'pouring' || props.book.bookTurning;
    const signature = JSON.stringify(state);
    if (!disposed && signature !== lastState) { lastState = signature; options.notify({ ...state }); }
  }
  function animate(to: T.Vector3, q: T.Quaternion, fov: number, done: () => void) {
    controls.enabled = false; walking.enable(false);
    blend = { from: camera.position.clone(), to, q0: camera.quaternion.clone(), q1: q, f0: camera.fov, f1: fov, time: 0, done };
    if (options.reduced()) advance(1); else options.request();
  }
  function advance(dt: number) {
    if (!blend) return;
    const longFlight = !options.walk() && blend.from.distanceToSquared(blend.to) > 36;
    blend.time += dt;
    const t = Math.min(1, blend.time / (longFlight ? 1 : .65));
    const ease = longFlight ? sampleFlight(camera.position, blend.from, blend.to, t) : t * t * (3 - 2 * t);
    if (!longFlight) camera.position.lerpVectors(blend.from, blend.to, ease);
    camera.quaternion.slerpQuaternions(blend.q0, blend.q1, ease);
    if (longFlight) {
      const lift = camera.position.y - T.MathUtils.lerp(blend.from.y, blend.to.y, ease);
      camera.rotateX(-Math.atan2(lift, 12) * .8);
    }
    camera.fov = T.MathUtils.lerp(blend.f0, blend.f1, ease); camera.updateProjectionMatrix();
    if (t === 1) { const done = blend.done; blend = null; done(); }
  }
  function restoreLimits() {
    controls.minDistance = LIMITS.minDistance; controls.maxDistance = LIMITS.maxDistance;
    controls.minPolarAngle = LIMITS.minPolar; controls.maxPolarAngle = LIMITS.maxPolar;
    controls.minAzimuthAngle = -Infinity; controls.maxAzimuthAngle = Infinity; controls.enableDamping = true;
  }
  function start(id: ActivityId) {
    if (state.active || blend || (options.walk() && state.nearby !== id)) return;
    if (!options.walk()) { controls.enableDamping = false; controls.update(); }
    saved = { position: camera.position.clone(), quaternion: camera.quaternion.clone(), target: controls.target.clone(), fov: camera.fov, zone: options.zone() };
    state.active = id; state.nearby = null; options.select('overview');
    const item = ACTIVITIES[id], position = new T.Vector3(...item.view), target = new T.Vector3(...item.target);
    // The detail card crops the canvas before entry; use the final viewport shape.
    const portrait = window.innerWidth < 700 && window.innerHeight > window.innerWidth;
    if (portrait) position.sub(target).multiplyScalar(1.45).add(target);
    const viewingDistance = position.distanceTo(target);
    lookCamera.position.copy(position); lookCamera.lookAt(target);
    controls.target.copy(target);
    animate(position, lookCamera.quaternion.clone(), id === 'tea' || portrait ? 58 : 46, () => {
      controls.minDistance = id === 'tea' ? viewingDistance * .9 : .85; controls.maxDistance = id === 'tea' ? viewingDistance * 1.1 : portrait ? 3.8 : 2.7;
      controls.minPolarAngle = .2; controls.maxPolarAngle = Math.PI / 2 - .08;
      const azimuth = new T.Spherical().setFromVector3(camera.position.clone().sub(target)).theta;
      controls.minAzimuthAngle = azimuth - (id === 'tea' ? .3 : .75); controls.maxAzimuthAngle = azimuth + (id === 'tea' ? .3 : .75);
      controls.enableDamping = true; controls.enabled = true; controls.update();
    });
    publish(); options.request();
  }
  function end(immediate = false) {
    if (!saved) { if (immediate && blend) advance(1); return; }
    const snapshot = saved; saved = null; blend = null;
    props.tea.update(0, 0, true); props.book.update(0, true); props.model.update(0, false, 0, true);
    state.active = null; state.nearby = null; options.select(snapshot.zone); restoreLimits();
    controls.target.copy(snapshot.target);
    const finish = () => { controls.enabled = !options.walk(); walking.enable(options.walk()); if (options.walk()) walking.sync(); else controls.update(); publish(); };
    if (immediate) { camera.position.copy(snapshot.position); camera.quaternion.copy(snapshot.quaternion); camera.fov = snapshot.fov; camera.updateProjectionMatrix(); finish(); }
    else animate(snapshot.position, snapshot.quaternion, snapshot.fov, finish);
    publish(); options.request();
  }
  function command(command: ActivityCommand) {
    if (!state.active || state.busy) return;
    if (state.active === 'tea' && command === 'primary') { if (props.tea.teaState === 'served') props.tea.resetTea(); props.tea.pourTea(); }
    if (state.active === 'book') { if (command === 'reset') props.book.resetBook(); else props.book.turnPage(command === 'previous' ? -1 : 1); }
    if (state.active === 'model') {
      if (command === 'primary') props.model.setExploded(!props.model.exploded);
      if (command === 'previous' || command === 'next') props.model.rotateModel(command === 'previous' ? -Math.PI / 6 : Math.PI / 6);
      if (command === 'reset') props.model.resetModel();
    }
    publish(); options.request();
  }
  function update(dt: number) {
    advance(dt);
    let nearest: ActivityId | null = null, best = Infinity;
    camera.getWorldDirection(direction);
    for (const { id, marker, anchor } of markers) {
      delta.copy(anchor).sub(camera.position); const distance = delta.length(), facing = delta.normalize().dot(direction);
      const visible = !state.active && !blend && (options.walk() ? distance < 6 && facing > 0 : options.zone() === ACTIVITIES[id].zone) && options.visible(anchor);
      marker.visible = visible;
      marker.quaternion.copy(camera.quaternion); marker.scale.setScalar(state.nearby === id ? 1.35 : 1);
      if (options.walk() && visible && distance < 2.7 && facing > .35 && distance < best) { nearest = id; best = distance; }
    }
    state.nearby = nearest; publish(); return !!blend;
  }
  function key(event: KeyboardEvent) {
    if (!state.active || event.defaultPrevented || event.repeat || event.ctrlKey || event.metaKey || event.altKey || (event.target instanceof HTMLElement && event.target.matches('input,textarea,select,[contenteditable=true]'))) return;
    if (event.code === 'Escape') { event.preventDefault(); end(); }
    else if (event.code === 'KeyE' || (state.active !== 'tea' && ['ArrowLeft', 'ArrowRight'].includes(event.code))) { event.preventDefault(); command(event.code === 'ArrowLeft' ? 'previous' : event.code === 'ArrowRight' ? 'next' : 'primary'); }
  }
  window.addEventListener('keydown', key);
  return { group, start, end, command, update, get active() { return state.active; }, get nearby() { return state.nearby; }, get cameraOwned() { return !!state.active || !!blend; },
    interact() { if (state.active) command('primary'); else if (state.nearby) start(state.nearby); },
    dispose() { disposed = true; window.removeEventListener('keydown', key); blend = null; saved = null; group.removeFromParent(); },
  };
}
