import { lakeside } from './Lakeside';
import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { LIMITS, VIEWS, pixelRatio, type Quality, type Zone } from '../config';
import { Kit } from './kit';
import { AgentDesk } from './AgentDesk';
import { ProductLab } from './ProductLab';
import { Library, CommunityWall } from './Library';
import { Terrace } from './Terrace';
import { FirstPerson, type MoveDirection } from './FirstPerson';
import { courtyardView, sampleFlight } from './cameraFlight';
import { PLACEMENT } from './layout';
import { VisitController } from './VisitController';
import type { ActivityId, ActivityCommand, VisitState } from '../activities';

export type ExploreMode = 'orbit' | 'walk';
export type StudioOptions = { night: boolean; paused: boolean; quality: Quality; roof: boolean; mode: ExploreMode };
export type StudioApi = {
  dispose: () => void;
  focus: (zone: Zone) => void;
  configure: (options: StudioOptions) => void;
  zoom: (factor: number) => void;
  move: (direction: MoveDirection, pressed: boolean) => void;
  entrance: () => void;
  interact: () => void;
  startActivity: (id: ActivityId) => void;
  activityCommand: (command: ActivityCommand) => void;
  endActivity: () => void;
};
type Callbacks = {
  progress: (value: number) => void;
  select: (zone: Zone) => void;
  hover: (zone: Zone | null) => void;
  fail: () => void;
  visit: (state: VisitState) => void;
};

export async function createStudio(
  host: HTMLDivElement,
  options: StudioOptions,
  callbacks: Callbacks,
  signal: AbortSignal,
): Promise<StudioApi> {
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'default' });
  const kit = new Kit(),
    scene = new T.Scene();
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.93;
  const fill = new T.HemisphereLight(0xfff5de, 0xb69783, 2.05);
  const keyLight = new T.DirectionalLight(0xffecd2, 2.15);
  keyLight.position.set(-6, 12, 8);
  scene.add(fill, keyLight);
  const canvas = renderer.domElement;
  canvas.tabIndex = 0;
  canvas.style.visibility = 'hidden';
  canvas.setAttribute(
    'aria-label',
    host.lang === 'zh'
      ? '3D 工作室。全景模式下方向键旋转，加减键缩放。漫游模式下 WASD 移动，拖动环顾，E 探索。'
      : '3D studio. Overview: arrows orbit, plus and minus zoom. Walk mode: WASD moves, drag looks around, E explores.',
  );
  canvas.setAttribute('role', 'img');
  host.appendChild(canvas);
  // The far side of the sky sphere must remain visible from the largest courtyard view.
  const camera = new T.PerspectiveCamera(38, host.clientWidth / Math.max(host.clientHeight, 1), 0.2, 360);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.075;
  controls.rotateSpeed = 0.65;
  controls.zoomSpeed = 0.85;
  controls.enablePan = false;
  controls.minDistance = LIMITS.minDistance;
  controls.maxDistance = LIMITS.maxDistance;
  controls.minPolarAngle = LIMITS.minPolar;
  controls.maxPolarAngle = LIMITS.maxPolar;
  let settings = { ...options },
    disposed = false,
    frame = 0,
    ready = false;
  let active: Zone = 'overview',
    hovered: Zone | null = null;
  let autoLow = false,
    sampling = true,
    demandOnly = false;
  let night = Number(options.night);
  let framing = 0;
  let lastTime = 0,
    elapsed = 0,
    meterStart = 0,
    frames = 0,
    sampleCount = 0,
    sampleTotal = 0;
  let transition: {
    from: T.Vector3;
    targetFrom: T.Vector3;
    to: T.Vector3;
    target: T.Vector3;
    start: number;
  } | null = null;
  let world: ReturnType<typeof lakeside> | undefined;
  let desk: ReturnType<typeof AgentDesk> | undefined;
  let products: ReturnType<typeof ProductLab> | undefined;
  let terrace: ReturnType<typeof Terrace> | undefined;
  let library: ReturnType<typeof Library> | undefined;
  let visit: ReturnType<typeof VisitController> | undefined;
  let wall: ReturnType<typeof CommunityWall> | undefined;
  const place = (object: T.Object3D, offset: readonly [number, number]) => {
    object.position.x += offset[0];
    object.position.z += offset[1];
    return object;
  };
  const targets: T.Object3D[] = [],
    objects: T.Object3D[] = [],
    raycaster = new T.Raycaster(),
    pointer = new T.Vector2();
  let pointerDown: { x: number; y: number } | null = null,
    dragged = false;
  let savedWalk: { position: T.Vector3; quaternion: T.Quaternion; fov: number } | null = null;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let observer: ResizeObserver | undefined;
  const initial = courtyardView('overview', camera.aspect);
  camera.position.copy(initial.position);
  controls.target.copy(initial.target);
  controls.update();
  const walking = FirstPerson(camera, canvas, request, interact);
  if (settings.mode === 'walk') {
    controls.enabled = false;
    walking.enable(true);
    walking.reset();
  }

  function request() {
    if (!disposed && ready && !frame && !document.hidden) frame = requestAnimationFrame(render);
  }
  function changeQuality() {
    const low = settings.quality === 'low' || autoLow;
    const scale = demandOnly
      ? 0.78
      : pixelRatio(low ? 'low' : settings.quality, window.devicePixelRatio || 1, host.clientWidth < 700);
    const pixelBudget = low ? 1050000 : settings.quality === 'auto' ? 1950000 : 3800000;
    const ratio = Math.min(scale, Math.sqrt(pixelBudget / Math.max(1, host.clientWidth * host.clientHeight)));
    if (renderer.getPixelRatio() !== ratio) renderer.setPixelRatio(ratio);
    request();
  }
  // Keep the pivot and hit tests on the subject, framing it beside the detail
  // card on desktop and underneath it in portrait. Never back into a wall.
  function frameSubject(width: number, height: number) {
    const side = width > 700;
    const fit = T.MathUtils.clamp(camera.aspect / (side ? 1.55 : 1.06), .38, 1);
    camera.zoom = T.MathUtils.lerp(1, fit, framing);
    if (framing) {
      camera.setViewOffset(width, height, side ? -Math.min(190, width * .16) * framing : 0,
        side ? 0 : -height * .13 * framing, width, height);
    } else camera.clearViewOffset();
  }
  function resize() {
    const width = host.clientWidth,
      height = host.clientHeight;
    if (!width || !height || disposed) return;
    const rotated = camera.aspect < 1.06 !== width / height < 1.06;
    camera.aspect = width / height;
    frameSubject(width, height);
    if (rotated && !visit?.cameraOwned && settings.mode === 'orbit' && active === 'overview') {
      transition = null;
      const view = courtyardView(active, camera.aspect);
      camera.position.copy(view.position);
      controls.target.copy(view.target);
      controls.update();
    }
    renderer.setSize(width, height, false);
    changeQuality();
    request();
  }
  function focus(zone: Zone) {
    visit?.end(true);
    callbacks.select(zone);
    active = zone;
    const view = courtyardView(zone, camera.aspect);
    if (settings.mode === 'walk') {
      request();
      return;
    }
    if (settings.paused || reduced.matches || demandOnly) {
      camera.position.copy(view.position);
      controls.target.copy(view.target);
      controls.update();
      transition = null;
    } else
      transition = {
        from: camera.position.clone(),
        targetFrom: controls.target.clone(),
        to: view.position,
        target: view.target,
        start: performance.now(),
      };
    request();
  }
  function zoom(factor: number) {
    if (visit?.cameraOwned) return;
    if (settings.mode === 'walk') {
      walking.zoom(factor);
      return;
    }
    transition = null;
    const offset = camera.position.clone().sub(controls.target);
    offset.setLength(T.MathUtils.clamp(offset.length() * factor, LIMITS.minDistance, LIMITS.maxDistance));
    camera.position.copy(controls.target).add(offset);
    controls.update();
    request();
  }
  const visibilityRay = new T.Raycaster();
  const blockers: T.Object3D[] = [];
  function sightline(at: T.Vector3) {
    const vector = at.clone().sub(camera.position);
    visibilityRay.far = Math.max(0, vector.length() - 0.08);
    visibilityRay.set(camera.position, vector.normalize());
    return !visibilityRay.intersectObjects(blockers, false).length;
  }
  function hit(event?: PointerEvent): Zone | null {
    if (event && settings.mode === 'orbit') {
      const bounds = canvas.getBoundingClientRect();
      pointer.set(
        ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
        (-(event.clientY - bounds.top) / bounds.height) * 2 + 1,
      );
    } else pointer.set(0, 0);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(settings.mode === 'walk' ? objects : targets, false);
    for (const hit of hits) {
      if (!(hit.object instanceof T.Mesh) || hit.object.userData.decorative) continue;
      if (settings.mode === 'walk' && (hit.distance > 4.5 || !sightline(hit.point))) return null;
      let object: T.Object3D | null = hit.object;
      let zone: Zone | null = null,
        visible = true;
      while (object) {
        if (!object.visible) visible = false;
        if (object.userData.zone) zone = object.userData.zone as Zone;
        object = object.parent;
      }
      if (visible) return zone;
    }
    return null;
  }
  function interact() {
    if (visit?.active || visit?.nearby) {
      visit.interact();
      request();
      return;
    }
    const zone = hit();
    if (zone) {
      callbacks.select(zone);
      active = zone;
      request();
    }
  }
  function move(event: PointerEvent) {
    if (pointerDown) {
      if (Math.hypot(event.clientX - pointerDown.x, event.clientY - pointerDown.y) > 6) dragged = true;
      return;
    }
    if (!ready || visit?.cameraOwned) return;
    const zone = hit(event);
    if (zone !== hovered) {
      hovered = zone;
      callbacks.hover(zone);
      canvas.style.cursor = zone ? 'pointer' : 'grab';
      request();
    }
  }
  function down(event: PointerEvent) {
    dragged = pointerDown !== null;
    pointerDown = { x: event.clientX, y: event.clientY };
    transition = null;
    canvas.style.cursor = 'grabbing';
  }
  function up(event: PointerEvent) {
    if (
      pointerDown &&
      !dragged &&
      Math.hypot(event.clientX - pointerDown.x, event.clientY - pointerDown.y) < 6 &&
      event.button === 0 &&
      ready &&
      !visit?.cameraOwned
    ) {
      if (settings.mode === 'walk' && visit?.nearby) visit.interact();
      else {
        const zone = hit(event);
        if (zone) {
          callbacks.select(zone);
          focus(zone);
        }
      }
    }
    pointerDown = null;
    canvas.style.cursor = 'grab';
  }
  function cancel() {
    pointerDown = null;
    hovered = null;
    callbacks.hover(null);
    canvas.style.cursor = 'grab';
  }
  function key(event: KeyboardEvent) {
    if (settings.mode === 'walk' || visit?.cameraOwned) return;
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', '+', '=', '-', 'Home'].includes(event.key)) return;
    event.preventDefault();
    transition = null;
    if (event.key === 'Home') {
      callbacks.select('overview');
      focus('overview');
      return;
    }
    if (['+', '=', '-'].includes(event.key)) {
      zoom(event.key === '-' ? 1.15 : 1 / 1.15);
      return;
    }
    const spherical = new T.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
    spherical.theta += event.key === 'ArrowLeft' ? 0.15 : event.key === 'ArrowRight' ? -0.15 : 0;
    spherical.phi = T.MathUtils.clamp(
      spherical.phi + (event.key === 'ArrowUp' ? -0.1 : event.key === 'ArrowDown' ? 0.1 : 0),
      LIMITS.minPolar,
      LIMITS.maxPolar,
    );
    camera.position.copy(controls.target).add(new T.Vector3().setFromSpherical(spherical));
    controls.update();
    request();
  }
  function visibility() {
    if (document.hidden) {
      cancelAnimationFrame(frame);
      frame = 0;
    } else {
      lastTime = 0;
      meterStart = performance.now();
      frames = 0;
      request();
    }
  }
  function contextLost(event: Event) {
    event.preventDefault();
    callbacks.fail();
    dispose();
  }
  function paint() {
    const near =
      camera.position.length() < 20 || settings.mode === 'walk' || !!visit?.cameraOwned || !settings.roof;
    const close = (x: number, z: number) =>
      near &&
      ((!settings.roof && active === 'overview') ||
        Math.hypot(camera.position.x - x, camera.position.z - z) < (transition ? 14 : 9.5));
    if (desk) desk.group.visible = close(0, -6);
    if (wall) wall.group.visible = close(0, -9);
    if (terrace) terrace.group.visible = close(8.6, 8.9);
    if (products) products.group.visible = close(8, -2);
    if (library) library.group.visible = close(-8, -2);
    const outside = Math.hypot(camera.position.x, camera.position.z) > 18;
    const closed = settings.mode === 'walk' ||
      (settings.roof && (outside || (!transition && !visit?.cameraOwned)));
    world?.update(elapsed, night, closed, camera.position.length() > 16);
    fill.intensity = 2.5 - night * 0.66;
    keyLight.intensity = 2.15 - night * 0.28;
    renderer.render(scene, camera);
  }
  function render(now: number) {
    frame = 0;
    if (disposed || document.hidden) return;
    const frameInterval = lastTime ? (now - lastTime) / 1000 : 0;
    const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 1 / 60;
    lastTime = now;
    const animated = !settings.paused && !reduced.matches && !demandOnly;
    if (animated) elapsed += dt;
    if (transition) {
      const t = animated ? Math.min((now - transition.start) / 1200, 1) : 1;
      const progress = sampleFlight(camera.position, transition.from, transition.to, t);
      controls.target.lerpVectors(transition.targetFrom, transition.target, progress);
      if (t === 1) transition = null;
    }
    const instant = settings.paused || reduced.matches;
    const productChanging = products?.update(elapsed, false, dt, instant);
    const teaChanging = terrace?.update(elapsed, dt, instant),
      bookChanging = library?.update(dt, instant);
    const visitChanging = visit?.update(dt);
    const inset = settings.mode === 'orbit' && active !== 'overview' && !visit?.cameraOwned ? 1 : 0;
    if (inset !== framing && host.clientWidth && host.clientHeight) {
      framing = animated ? T.MathUtils.damp(framing, inset, 9, dt) : inset;
      if (Math.abs(framing - inset) < .001) framing = inset;
      frameSubject(host.clientWidth, host.clientHeight);
    }
    const changing = visit?.cameraOwned
      ? controls.enabled && controls.update()
      : settings.mode === 'orbit'
        ? controls.update()
        : walking.update(dt);
    const goal = Number(settings.night);
    night = demandOnly || instant ? goal : T.MathUtils.damp(night, goal, 5, dt);
    if (Math.abs(night - goal) < 0.003) night = goal;
    const lightChanging = night !== goal;
    if (desk?.group.visible) desk.update(elapsed);
    if (settings.mode === 'walk' && !visit?.cameraOwned && (frames % 4 === 0 || !animated || changing)) {
      const zone = hit();
      if (zone !== hovered) {
        hovered = zone;
        callbacks.hover(zone);
      }
    }
    paint();
    frames++;
    if (now - meterStart > 1200) {
      host.dataset.nightMix = night.toFixed(2);
      host.dataset.fps = String(Math.round((frames * 1000) / (now - meterStart)));
      host.dataset.drawCalls = String(renderer.info.render.calls);
      host.dataset.triangles = String(renderer.info.render.triangles);
      meterStart = now;
      frames = 0;
    }
    // Exclude intervals across tab switches and camera transitions. Very slow
    // renderers can still explore on demand without continuously queuing frames.
    if (animated && settings.quality === 'auto' && !transition && frameInterval > 0) {
      sampleTotal += frameInterval;
      sampleCount++;
      if (sampleCount >= 4 && sampleTotal / sampleCount > 0.18) {
        demandOnly = true;
        autoLow = true;
        sampling = false;
        changeQuality();
      } else if (sampleCount >= (sampling ? 40 : 120)) {
        const average = sampleTotal / sampleCount;
        const lower = sampling ? average > 0.021 : autoLow || average > 0.028;
        sampling = false;
        if (autoLow !== lower) {
          autoLow = lower;
          changeQuality();
        }
        sampleCount = 0;
        sampleTotal = 0;
      }
    }
    if (
      animated ||
      transition ||
      changing ||
      lightChanging ||
      productChanging ||
      teaChanging ||
      bookChanging ||
      visitChanging
    )
      request();
  }
  function dispose() {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(frame);
    observer?.disconnect();
    visit?.dispose();
    walking.dispose();
    controls.dispose();
    controls.removeEventListener('change', request);
    canvas.removeEventListener('pointermove', move);
    canvas.removeEventListener('pointerdown', down);
    canvas.removeEventListener('pointerup', up);
    canvas.removeEventListener('pointercancel', cancel);
    canvas.removeEventListener('pointerleave', cancel);
    canvas.removeEventListener('keydown', key);
    canvas.removeEventListener('webglcontextlost', contextLost);
    document.removeEventListener('visibilitychange', visibility);
    reduced.removeEventListener('change', request);
    signal.removeEventListener('abort', dispose);
    scene.traverse((object) => {
      if (object instanceof T.InstancedMesh) object.dispose();
    });
    kit.dispose();
    scene.clear();
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
  }
  const checkpoint = async (progress: number) => {
    if (signal.aborted) throw new DOMException('Cancelled', 'AbortError');
    callbacks.progress(progress);
    await new Promise((resolve) => setTimeout(resolve, 16));
    if (signal.aborted) throw new DOMException('Cancelled', 'AbortError');
  };
  signal.addEventListener('abort', dispose, { once: true });
  try {
    await checkpoint(18);
    world = lakeside(kit);
    scene.add(world.group);
    // Broad hit volumes avoid raycasting every roof tile or leaf on pointer movement.
    for (const [zone, x, y, z, w, h, d] of [
      ['library', -8.2, 2, -1.1, 6, 4.8, 8],
      ['products', 8.2, 2, -1.1, 6, 4.8, 8],
      ['agents', 0, 3.7, -6.9, 8, 8, 8],
      ['community', 0.25, 2.22, -10.6, 1.6, 2.3, 0.2],
      ['terrace', 8.8, 1.92, 8.49, 5.6, 4.4, 5.6],
    ] as const) {
      const volume = new T.Mesh(kit.geometry(new T.BoxGeometry(w, h, d)), kit.palette.wood);
      volume.position.set(x, y, z);
      volume.updateMatrixWorld();
      volume.userData.zone = zone;
      targets.push(volume);
    }
    for (const id of ['agents', 'library', 'products', 'community', 'terrace'] as const) {
      const object = new T.Mesh(kit.geometry(new T.BoxGeometry(1.94, 1.7, 1.06)), kit.palette.wood);
      object.position.set(...VIEWS[id].target);
      if (id === 'terrace') object.position.set(8.6, 0.75, 8.9);
      object.updateMatrixWorld();
      object.userData.zone = id;
      objects.push(object);
    }
    resize();
    paint();
    canvas.style.visibility = '';
    await checkpoint(55);
    kit.prepareMaterials();
    desk = AgentDesk(kit);
    products = ProductLab(kit);
    scene.add(place(desk.group, PLACEMENT.work), place(products.group, PLACEMENT.products));
    await checkpoint(75);
    library = Library(kit);
    wall = CommunityWall(kit);
    terrace = Terrace(kit);
    scene.add(
      place(library.group, PLACEMENT.library),
      place(wall.group, PLACEMENT.work),
      place(terrace.group, PLACEMENT.tea),
    );
    blockers.push(...world.group.children.filter((child) => child.userData.zone));
    visit = VisitController(
      kit,
      camera,
      controls,
      walking,
      { tea: terrace, book: library, model: products },
      {
        walk: () => settings.mode === 'walk',
        reduced: () => reduced.matches || settings.paused || demandOnly,
        zone: () => active,
        select: (zone) => {
          active = zone;
          callbacks.select(zone);
        },
        request,
        visible: sightline,
        notify: (state) => {
          host.dataset.activity = state.active ?? '';
          host.dataset.nearby = state.nearby ?? '';
          host.dataset.activityBusy = String(state.busy);
          host.dataset.tea = state.tea;
          host.dataset.bookPage = String(state.page);
          host.dataset.modelExploded = String(state.exploded);
          host.dataset.modelAngle = String(state.angle);
          callbacks.visit(state);
        },
      },
    );
    scene.add(visit.group);
    paint();
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerdown', down);
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', cancel);
    canvas.addEventListener('pointerleave', cancel);
    canvas.addEventListener('keydown', key);
    canvas.addEventListener('webglcontextlost', contextLost);
    document.addEventListener('visibilitychange', visibility);
    reduced.addEventListener('change', request);
    controls.addEventListener('change', request);
    observer = new ResizeObserver(resize);
    observer.observe(host);
    ready = true;
    callbacks.progress(100);
    meterStart = performance.now();
    request();
    return {
      dispose,
      focus,
      zoom,
      move: (direction, pressed) => {
        if (!visit?.cameraOwned) walking.move(direction, pressed);
      },
      interact,
      startActivity: (id) => {
        transition = null;
        visit?.start(id);
        request();
      },
      activityCommand: (command) => {
        visit?.command(command);
        request();
      },
      endActivity: () => {
        visit?.end();
        request();
      },
      entrance() {
        visit?.end(true);
        if (settings.mode === 'walk') {
          walking.reset();
          callbacks.select('overview');
          active = 'overview';
          request();
        } else focus('overview');
      },
      configure(next) {
        const qualityChanged = settings.quality !== next.quality,
          modeChanged = settings.mode !== next.mode;
        if (modeChanged) {
          visit?.end(true);
          active = 'overview';
          callbacks.select('overview');
          hovered = null;
          callbacks.hover(null);
        }
        if (modeChanged && settings.mode === 'walk')
          savedWalk = { position: camera.position.clone(), quaternion: camera.quaternion.clone(), fov: camera.fov };
        settings = { ...next };
        if (modeChanged) {
          resize();
          transition = null;
          controls.enabled = settings.mode === 'orbit';
          walking.enable(settings.mode === 'walk');
          if (settings.mode === 'walk') {
            if (savedWalk) {
              camera.position.copy(savedWalk.position);
              camera.quaternion.copy(savedWalk.quaternion);
              camera.fov = savedWalk.fov;
              walking.sync();
            } else walking.reset();
          } else {
            camera.fov = 38;
            camera.updateProjectionMatrix();
            focus('overview');
          }
        }
        if (qualityChanged) {
          autoLow = false;
          sampling = true;
          demandOnly = false;
          sampleCount = sampleTotal = lastTime = 0;
          changeQuality();
        }
        request();
      },
    };
  } catch (error) {
    dispose();
    throw error;
  }
}
