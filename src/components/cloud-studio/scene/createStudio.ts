import { swifts } from './Swifts';
import { autumn } from './Autumn';
import * as T from 'three';
import { summitGarden } from './SummitGarden';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { LIMITS, VIEWS, pixelRatio, type Quality, type Zone } from '../config';
import { Kit } from './kit';
import { Architecture } from './Architecture';
import { Atmosphere } from './Atmosphere';
import { AgentDesk } from './AgentDesk';
import { ProductLab } from './ProductLab';
import { Library, CommunityWall } from './Library';
import { Terrace } from './Terrace';
import { FirstPerson, type MoveDirection } from './FirstPerson';
import { Porch } from './Porch';
import { CourtyardGarden } from './CourtyardGarden';
import { createGardenArchitecture } from './GardenArchitecture';
import { createGardenPine } from './GardenPine';
import { PLACEMENT } from './layout';
import { LivedIn } from './LivedIn';
import { SongFurnishings } from './SongFurnishings';
import { PaperScreens } from './PaperScreens';
import { StudioEffects } from './StudioEffects';
import { VisitController } from './VisitController';
import type { ActivityId, ActivityCommand, VisitState } from '../activities';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export type ExploreMode = 'orbit' | 'walk';
export type StudioOptions = { night: boolean; paused: boolean; quality: Quality; roof: boolean; mode: ExploreMode };
export type StudioApi = { dispose: () => void; focus: (zone: Zone) => void; configure: (options: StudioOptions) => void; zoom: (factor: number) => void; move: (direction: MoveDirection, pressed: boolean) => void; entrance: () => void; interact: () => void; startActivity: (id: ActivityId) => void; activityCommand: (command: ActivityCommand) => void; endActivity: () => void };
type Callbacks = { progress: (value: number) => void; select: (zone: Zone) => void; hover: (zone: Zone | null) => void; fail: () => void; visit: (state: VisitState) => void };

export async function createStudio(host: HTMLDivElement, options: StudioOptions, callbacks: Callbacks, signal: AbortSignal): Promise<StudioApi> {
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'default' });
  const kit = new Kit(), scene = new T.Scene();
  renderer.outputColorSpace = T.SRGBColorSpace; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = .93;
  let environment: T.WebGLRenderTarget | undefined;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
  const canvas = renderer.domElement; canvas.tabIndex = 0;canvas.style.visibility='hidden';
  canvas.setAttribute('aria-label', host.lang === 'zh' ? '3D 工作室。全景模式下方向键旋转，加减键缩放。漫游模式下 WASD 移动，拖动环顾，E 探索。' : '3D studio. Overview: arrows orbit, plus and minus zoom. Walk mode: WASD moves, drag looks around, E explores.');
  canvas.setAttribute('role', 'img'); host.appendChild(canvas);
  // The far side of the sky sphere must remain visible from the largest courtyard view.
  const camera = new T.PerspectiveCamera(38, host.clientWidth / Math.max(host.clientHeight, 1), .2, 360);
  const effects = StudioEffects(renderer, scene, camera);
  renderer.info.autoReset = false;
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true; controls.dampingFactor = .075; controls.rotateSpeed = .65; controls.zoomSpeed = .85;
  controls.enablePan = false; controls.minDistance = LIMITS.minDistance; controls.maxDistance = LIMITS.maxDistance;
  controls.minPolarAngle = LIMITS.minPolar; controls.maxPolarAngle = LIMITS.maxPolar;
  let settings = { ...options }, disposed = false, frame = 0, ready = false;
  let active: Zone = 'overview', hovered: Zone | null = null;
  // Start auto with one inexpensive pass. Enable ambient occlusion and higher
  // resolution only after measuring the actual frame budget on this device.
  let autoLow = options.quality === 'auto', sampling = autoLow, demandOnly = false;
  let lastTime = 0, elapsed = 0, meterStart = 0, frames = 0, sampleCount = 0, sampleTotal = 0;
  let transition: { from: T.Vector3; targetFrom: T.Vector3; to: T.Vector3; target: T.Vector3; start: number } | null = null;
  let atmosphere: ReturnType<typeof Atmosphere> | undefined;
  let birds: ReturnType<typeof swifts> | undefined;
  let grove: ReturnType<typeof autumn> | undefined;
  let building: ReturnType<typeof Architecture> | undefined;
  let desk: ReturnType<typeof AgentDesk> | undefined;
  let products: ReturnType<typeof ProductLab> | undefined;
  let terrace: ReturnType<typeof Terrace> | undefined;
  let library: ReturnType<typeof Library> | undefined;
  let visit: ReturnType<typeof VisitController> | undefined;
  let garden: ReturnType<typeof CourtyardGarden> | undefined;
  let gardenArchitecture: ReturnType<typeof createGardenArchitecture> | undefined;
  const place = (object: T.Object3D, offset: readonly [number,number]) => { object.position.x += offset[0]; object.position.z += offset[1]; return object; };
  const targets: T.Object3D[] = [], raycaster = new T.Raycaster(), pointer = new T.Vector2();
  let pointerDown: { x: number; y: number } | null = null, dragged = false;
  let savedWalk: { position: T.Vector3; quaternion: T.Quaternion; fov:number } | null = null;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let observer: ResizeObserver | undefined;
  const getView = (zone: Zone) => {
    const view = VIEWS[zone], target = new T.Vector3(...view.target);
    const aspect = host.clientWidth / Math.max(host.clientHeight, 1);
    if (zone === 'overview' && host.clientWidth < 700) {
      target.set(.1,-.9,-.5);
      return { target, position: target.clone().add(new T.Vector3(2,31,32).multiplyScalar(Math.max(1.37,1.21/aspect))) };
    }
    return { target, position: target.clone().add(new T.Vector3(...view.offset).multiplyScalar(zone === 'overview' ? Math.max(1.23, 1.22 / aspect) : 1)) };
  };
  const initial = getView('overview'); camera.position.copy(initial.position); controls.target.copy(initial.target); controls.update();
  const walking = FirstPerson(camera, canvas, request, interact);
  if (settings.mode === 'walk') { controls.enabled = false; walking.enable(true); walking.reset(); }

  function request() { if (!disposed && ready && !frame && !document.hidden) frame = requestAnimationFrame(render); }
  function setGardenView(enclosed = settings.mode==='walk'||settings.roof) {
    atmosphere?.setPanorama(settings.mode === 'orbit' && !visit?.cameraOwned);

    garden?.setWaterView(enclosed,settings.quality==='low'||autoLow,host.clientWidth<700);
  }
  function changeQuality() {
    const low = settings.quality === 'low' || autoLow;
    const scale = demandOnly ? .74 : pixelRatio(low ? 'low' : settings.quality, window.devicePixelRatio || 1, host.clientWidth < 700);
    const pixelBudget = low ? 2100000 : settings.quality === 'auto' ? 3200000 : 6400000;
    const ratio = Math.min(scale, Math.sqrt(pixelBudget / Math.max(1, host.clientWidth * host.clientHeight)));
    if (renderer.getPixelRatio() !== ratio) renderer.setPixelRatio(ratio);
    const size = demandOnly ? 512 : settings.quality === 'low' || autoLow ? 1024 : 2048;
    if (atmosphere && atmosphere.sun.shadow.mapSize.x !== size) {
      atmosphere.sun.shadow.mapSize.set(size, size); atmosphere.sun.shadow.map?.dispose(); atmosphere.sun.shadow.map = null;
    }
    effects.resize(host.clientWidth, host.clientHeight, settings.quality === 'low' || autoLow);
    setGardenView();
    renderer.shadowMap.needsUpdate = true; request();
  }
  function resize() {
    const width = host.clientWidth, height = host.clientHeight;
    if (!width || !height || disposed) return;
    camera.aspect = width / height; camera.updateProjectionMatrix(); renderer.setSize(width, height, false);
    changeQuality(); request();
  }
  function focus(zone: Zone) {
    visit?.end(true);
    callbacks.select(zone);
    active = zone; const view = getView(zone);
    if (settings.mode === 'walk') { request(); return; }
    if (reduced.matches || demandOnly) { camera.position.copy(view.position); controls.target.copy(view.target); controls.update(); transition = null; }
    else transition = { from: camera.position.clone(), targetFrom: controls.target.clone(), to: view.position, target: view.target, start: performance.now() };
    request();
  }
  function zoom(factor: number) {
    if (visit?.cameraOwned) return;
    if (settings.mode === 'walk') { walking.zoom(factor); return; }
    transition = null;
    const offset = camera.position.clone().sub(controls.target);
    offset.setLength(T.MathUtils.clamp(offset.length() * factor, LIMITS.minDistance, LIMITS.maxDistance));
    camera.position.copy(controls.target).add(offset); controls.update(); request();
  }
  function hit(event?: PointerEvent): Zone | null {
    if (event && settings.mode === 'orbit') {
      const bounds = canvas.getBoundingClientRect();
      pointer.set((event.clientX - bounds.left) / bounds.width * 2 - 1, -(event.clientY - bounds.top) / bounds.height * 2 + 1);
    } else pointer.set(0, 0);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(building ? [building.group, ...targets] : targets, true);
    for (const hit of hits) {
      if (!(hit.object instanceof T.Mesh) || hit.object.userData.decorative) continue;
      if (settings.mode === 'walk' && hit.distance > 4.5) return null;
      let object: T.Object3D | null = hit.object;
      let zone: Zone | null = null, visible = true;
      while (object) { if (!object.visible) visible = false; if (object.userData.zone) zone = object.userData.zone as Zone; object = object.parent; }
      if (visible) return zone;
    }
    return null;
  }
  function interact() { if (visit?.active || visit?.nearby) { visit.interact(); request(); return; } const zone = hit(); if (zone) { callbacks.select(zone); active = zone; request(); } }
  function move(event: PointerEvent) {
    if (pointerDown) { if (Math.hypot(event.clientX - pointerDown.x, event.clientY - pointerDown.y) > 6) dragged = true; return; }
    if (!ready || visit?.cameraOwned) return;
    const zone = hit(event);
    if (zone !== hovered) { hovered = zone; callbacks.hover(zone); canvas.style.cursor = zone ? 'pointer' : 'grab'; request(); }
  }
  function down(event: PointerEvent) { dragged = pointerDown !== null; pointerDown = { x: event.clientX, y: event.clientY }; transition = null; canvas.style.cursor = 'grabbing'; }
  function up(event: PointerEvent) {
    if (pointerDown && !dragged && Math.hypot(event.clientX - pointerDown.x, event.clientY - pointerDown.y) < 6 && event.button === 0 && ready && !visit?.cameraOwned) {
      if (settings.mode === 'walk' && visit?.nearby) visit.interact();
      else { const zone = hit(event); if (zone) { callbacks.select(zone); focus(zone); } }
    }
    pointerDown = null; canvas.style.cursor = 'grab';
  }
  function cancel() { pointerDown = null; hovered = null; callbacks.hover(null); canvas.style.cursor = 'grab'; }
  function key(event: KeyboardEvent) {
    if (settings.mode === 'walk' || visit?.cameraOwned) return;
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', '+', '=', '-', 'Home'].includes(event.key)) return;
    event.preventDefault(); transition = null;
    if (event.key === 'Home') { callbacks.select('overview'); focus('overview'); return; }
    if (['+', '=', '-'].includes(event.key)) { zoom(event.key === '-' ? 1.15 : 1 / 1.15); return; }
    const spherical = new T.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
    spherical.theta += event.key === 'ArrowLeft' ? .15 : event.key === 'ArrowRight' ? -.15 : 0;
    spherical.phi = T.MathUtils.clamp(spherical.phi + (event.key === 'ArrowUp' ? -.1 : event.key === 'ArrowDown' ? .1 : 0), LIMITS.minPolar, LIMITS.maxPolar);
    camera.position.copy(controls.target).add(new T.Vector3().setFromSpherical(spherical)); controls.update(); request();
  }
  function visibility() { if (document.hidden) { cancelAnimationFrame(frame); frame = 0; } else { lastTime = 0; meterStart = performance.now(); frames = 0; request(); } }
  function contextLost(event: Event) { event.preventDefault(); callbacks.fail(); dispose(); }
  let lastShadowTime=0,lastShadowEnclosed:boolean|undefined;
  function render(now: number) {
    frame = 0; if (disposed || document.hidden) return;
    const frameInterval = lastTime ? (now - lastTime) / 1000 : 0;
    const dt = lastTime ? Math.min((now - lastTime) / 1000, .05) : 1 / 60; lastTime = now;
    const animated = !settings.paused && !reduced.matches && !demandOnly;
    if (animated) elapsed += dt;
    if (transition) {
      const t = Math.min((now - transition.start) / 1050, 1), eased = 1 - (1 - t) ** 3;
      camera.position.lerpVectors(transition.from, transition.to, eased); controls.target.lerpVectors(transition.targetFrom, transition.target, eased);
      if (t === 1) transition = null;
    }
    const instant = settings.paused || reduced.matches;
    const productChanging = products?.update(elapsed, false, dt, instant);
    const teaChanging = terrace?.update(elapsed, dt, instant), bookChanging = library?.update(dt, instant);
    const visitChanging = visit?.update(dt);
    const changing = visit?.cameraOwned ? (controls.enabled && controls.update()) : settings.mode === 'orbit' ? controls.update() : walking.update(dt);
    const lightChanging = atmosphere?.update(elapsed, settings.night, demandOnly || instant ? 10 : dt, settings.mode==='walk'||settings.roof);
    if(atmosphere) host.dataset.nightMix=atmosphere.nightMix.toFixed(3);
    birds?.update(elapsed,atmosphere?.nightMix ?? 0);
    desk?.update(elapsed);
    if (animated) { grove?.update(elapsed); garden?.setTime(elapsed); }
    if (building) {building.roof.visible = settings.mode === 'walk' || settings.roof;building.facade.visible=settings.mode === 'walk' || settings.roof;building.setLight(atmosphere?.nightMix ?? 0);}
    garden?.setLight(atmosphere?.nightMix ?? 0);gardenArchitecture?.setLight(atmosphere?.nightMix ?? 0);setGardenView();
    if (settings.mode === 'walk' && !visit?.cameraOwned && (frames % 4 === 0 || !animated || changing)) {
      const zone = hit(); if (zone !== hovered) { hovered = zone; callbacks.hover(zone); }
    }
    // Camera motion does not change the fixed garden lights' shadow maps. Only
    // the subtle moving foliage/desk objects need a bounded 15 Hz refresh.
    const enclosed=settings.mode==='walk'||settings.roof;
    const refreshShadows=!!lightChanging||!!productChanging||!!teaChanging||!!bookChanging||lastShadowEnclosed!==enclosed||(animated&&now-lastShadowTime>=1000/15);
    if(refreshShadows){lastShadowTime=now;lastShadowEnclosed=enclosed;}
    effects.render(refreshShadows);
    host.dataset.shadowUpdates=String(effects.shadowUpdates);
    host.dataset.camera=camera.position.toArray().map(n=>n.toFixed(2)).join(',');host.dataset.fov=String(camera.fov);host.dataset.mode=settings.mode;
    if(garden){host.dataset.reflectionUpdates=String(garden.waterReflectionUpdates);host.dataset.reflectionSize=String(garden.waterReflectionSize);}
    frames++;
    if (now - meterStart > 1200) {
      host.dataset.fps = String(Math.round(frames * 1000 / (now - meterStart)));
      host.dataset.drawCalls = String(renderer.info.render.calls); host.dataset.triangles = String(renderer.info.render.triangles);
      meterStart = now; frames = 0;
    }
    // Exclude intervals across tab switches and camera transitions. Very slow
    // renderers can still explore on demand without continuously queuing frames.
    if (animated && settings.quality === 'auto' && !transition && frameInterval > 0) {
      sampleTotal += frameInterval;
      sampleCount++;
      if (sampleCount >= 4 && sampleTotal / sampleCount > .18) {
        demandOnly = true;
        autoLow = true;
        sampling = false;
        changeQuality();
      } else if (sampleCount >= (sampling ? 40 : 120)) {
        const average = sampleTotal / sampleCount;
        const lower = sampling ? average > .021 : autoLow || average > .028;
        sampling = false;
        if (autoLow !== lower) { autoLow = lower; changeQuality(); }
        sampleCount = 0;
        sampleTotal = 0;
      }
    }
    if (animated || transition || changing || lightChanging || productChanging || teaChanging || bookChanging || visitChanging || garden?.waterPending) request();
  }
  function dispose() {
    if (disposed) return; disposed = true; cancelAnimationFrame(frame); observer?.disconnect();
    visit?.dispose(); walking.dispose(); controls.dispose(); controls.removeEventListener('change', request);
    canvas.removeEventListener('pointermove', move); canvas.removeEventListener('pointerdown', down); canvas.removeEventListener('pointerup', up);
    canvas.removeEventListener('pointercancel', cancel); canvas.removeEventListener('pointerleave', cancel); canvas.removeEventListener('keydown', key);
    canvas.removeEventListener('webglcontextlost', contextLost); document.removeEventListener('visibilitychange', visibility); reduced.removeEventListener('change', request);
    signal.removeEventListener('abort', dispose);
    atmosphere?.sun.shadow.map?.dispose();
    atmosphere?.interior.shadow.map?.dispose();environment?.dispose();
    scene.traverse(object => { if (object instanceof T.InstancedMesh) object.dispose(); });
    garden?.dispose();effects.dispose(); kit.dispose(); scene.clear(); renderer.dispose(); renderer.forceContextLoss(); canvas.remove();
  }
  const checkpoint = async (progress: number) => {
    if (signal.aborted) throw new DOMException('Cancelled', 'AbortError');
    callbacks.progress(progress); await new Promise(resolve => setTimeout(resolve, 16));
    if (signal.aborted) throw new DOMException('Cancelled', 'AbortError');
  };
  signal.addEventListener('abort', dispose, { once: true });
  try {
    await checkpoint(18); kit.prepareMaterials();
    const roomEnvironment = new RoomEnvironment(), pmrem = new T.PMREMGenerator(renderer);
    environment=pmrem.fromScene(roomEnvironment,.04);scene.environment=environment.texture;scene.environmentIntensity=.32;roomEnvironment.dispose();pmrem.dispose();
    atmosphere = Atmosphere(kit, scene); scene.add(atmosphere.group);
    await checkpoint(34); building = Architecture(kit); building.roof.visible = options.mode==='walk'||options.roof;building.facade.visible=options.mode==='walk'||options.roof;
    birds=swifts(kit); scene.add(birds.flock);
    grove=autumn(kit); scene.add(building.group, summitGarden(kit), grove.group);
    await checkpoint(49); desk = AgentDesk(kit); products = ProductLab(kit); scene.add(place(desk.group,PLACEMENT.work), place(products.group,PLACEMENT.products)); targets.push(desk.group, products.group);
    await checkpoint(65); library = Library(kit); const community = CommunityWall(kit); terrace = Terrace(kit);
    const porch = Porch(kit);
    const furnishings = SongFurnishings(kit), screens = PaperScreens(kit);
    garden = CourtyardGarden(kit); gardenArchitecture = createGardenArchitecture(kit);
    scene.add(place(furnishings.group,PLACEMENT.work), place(screens.group,PLACEMENT.products), garden.group, gardenArchitecture.group, createGardenPine(kit)); targets.push(furnishings.group, screens.group, gardenArchitecture.group);
    scene.add(place(library.group,PLACEMENT.library), place(community.group,PLACEMENT.work), place(terrace.group,PLACEMENT.tea), place(porch.group,PLACEMENT.tea), LivedIn(kit).group); targets.push(library.group, community.group, terrace.group, porch.group);
    const visibilityRay = new T.Raycaster();
    visit = VisitController(kit, camera, controls, walking, { tea: terrace, book: library, model: products }, {
      walk: () => settings.mode === 'walk', reduced: () => reduced.matches, zone: () => active,
      select: zone => { active = zone; callbacks.select(zone); }, request,
      visible: at => {
        const vector = at.clone().sub(camera.position); visibilityRay.set(camera.position, vector.clone().normalize()); visibilityRay.far = Math.max(0, vector.length() - .08);
        return !visibilityRay.intersectObjects([building!.group, gardenArchitecture!.group], true).some(hit => {
          let node: T.Object3D | null = hit.object;
          while (node) { if (!node.visible) return false; node = node.parent; }
          return !(hit.object as T.Mesh).material || !(hit.object as T.Mesh).userData.decorative;
        });
      },
      notify: state => {
        host.dataset.activity = state.active ?? ''; host.dataset.nearby = state.nearby ?? ''; host.dataset.activityBusy = String(state.busy);
        host.dataset.tea = state.tea; host.dataset.bookPage = String(state.page); host.dataset.modelExploded = String(state.exploded); host.dataset.modelAngle = String(state.angle);
        callbacks.visit(state);
      },
    });
    scene.add(visit.group);
    resize(); atmosphere.update(0, settings.night, 10, settings.mode==='walk'||settings.roof); scene.updateMatrixWorld(true);
    // Draw the requested view only. Precompiling every combination of roof
    // and lighting delayed first paint and could outlive an aborted renderer.
    await checkpoint(86);
    building.setLight(atmosphere.nightMix);
    garden.setLight(atmosphere.nightMix);
    gardenArchitecture.setLight(atmosphere.nightMix);
    setGardenView();
    effects.render();
    canvas.style.visibility = '';
    canvas.addEventListener('pointermove', move); canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', cancel); canvas.addEventListener('pointerleave', cancel); canvas.addEventListener('keydown', key);
    canvas.addEventListener('webglcontextlost', contextLost); document.addEventListener('visibilitychange', visibility); reduced.addEventListener('change', request);
    controls.addEventListener('change', request); observer = new ResizeObserver(resize); observer.observe(host);
    ready = true; callbacks.progress(100); meterStart = performance.now(); request();
    return { dispose, focus, zoom, move: (direction, pressed) => { if (!visit?.cameraOwned) walking.move(direction, pressed); }, interact,
      startActivity: id => { transition = null; visit?.start(id); renderer.shadowMap.needsUpdate = true; request(); },
      activityCommand: command => { visit?.command(command); renderer.shadowMap.needsUpdate = true; request(); },
      endActivity: () => { visit?.end(); renderer.shadowMap.needsUpdate = true; request(); },
      entrance() { visit?.end(true); if (settings.mode === 'walk') { walking.reset(); callbacks.select('overview'); active = 'overview'; request(); } else focus('overview'); },
      configure(next) {
        const qualityChanged = settings.quality !== next.quality, modeChanged = settings.mode !== next.mode;
        if (modeChanged) { visit?.end(true); active = 'overview'; callbacks.select('overview'); hovered = null; callbacks.hover(null); }
        if (modeChanged && settings.mode === 'walk') savedWalk = { position: camera.position.clone(), quaternion: camera.quaternion.clone(),fov:camera.fov };
        settings = { ...next };
        if (modeChanged) {
          resize();
          transition = null; controls.enabled = settings.mode === 'orbit'; walking.enable(settings.mode === 'walk');
          if (settings.mode === 'walk') {
            if (savedWalk) { camera.position.copy(savedWalk.position); camera.quaternion.copy(savedWalk.quaternion);camera.fov=savedWalk.fov; walking.sync(); } else walking.reset();
          } else { camera.fov = 38; camera.updateProjectionMatrix(); focus('overview'); }
        }
        if (qualityChanged) {
          autoLow = sampling = settings.quality === 'auto';
          demandOnly = false;
          sampleCount = sampleTotal = lastTime = 0;
          changeQuality();
        }
        request();
      },
    };
  } catch (error) { dispose(); throw error; }
}
