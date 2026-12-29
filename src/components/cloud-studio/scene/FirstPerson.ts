import * as T from 'three';
import { moveOnFloor, WALK_SPEED } from './walking';
import { ENTRANCE } from './layout';

export type MoveDirection = 'forward' | 'back' | 'left' | 'right';

export function FirstPerson(camera: T.PerspectiveCamera, canvas: HTMLCanvasElement, request: () => void, interact: () => void) {
  const keys = new Set<string>(), touch = new Set<MoveDirection>();
  let enabled = false, yaw = 0, pitch = 0;
  let pointer: { id: number; x: number; y: number } | null = null;
  const eye = 1.72;
  function orient() { camera.rotation.order = 'YXZ'; camera.rotation.set(pitch, yaw, 0); }
  function onDown(event: PointerEvent) {
    if (!enabled || event.button !== 0) return;
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY }; canvas.setPointerCapture(event.pointerId);
  }
  function onMove(event: PointerEvent) {
    if (!enabled || !pointer || pointer.id !== event.pointerId) return;
    yaw -= (event.clientX - pointer.x) * .0035;
    pitch = T.MathUtils.clamp(pitch - (event.clientY - pointer.y) * .0035, -1.1, 1.1);
    pointer.x = event.clientX; pointer.y = event.clientY; orient(); request();
  }
  function onUp(event: PointerEvent) { if (pointer?.id === event.pointerId) pointer = null; }
  function keyDown(event: KeyboardEvent) {
    if (!enabled || event.ctrlKey || event.metaKey || event.altKey || (event.target instanceof HTMLElement && (event.target.matches('input,select,textarea') || event.target.isContentEditable))) return;
    if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) { event.preventDefault(); keys.add(event.code); request(); }
    if (event.code === 'KeyE' && !event.repeat) { event.preventDefault(); interact(); }
  }
  function keyUp(event: KeyboardEvent) { keys.delete(event.code); }
  function clear() { keys.clear(); touch.clear(); pointer = null; }
  function wheel(event: WheelEvent) {
    if (!enabled) return; event.preventDefault();
    camera.fov = T.MathUtils.clamp(camera.fov + event.deltaY * .025, 42, 100); camera.updateProjectionMatrix(); request();
  }
  canvas.addEventListener('pointerdown', onDown); canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp); canvas.addEventListener('pointercancel', onUp);
  canvas.addEventListener('wheel', wheel, { passive: false });
  window.addEventListener('keydown', keyDown); window.addEventListener('keyup', keyUp); window.addEventListener('blur', clear);
  document.addEventListener('visibilitychange', clear);
  return {
    enable(value: boolean) { enabled = value; clear(); },
    reset() {
      const portrait = camera.aspect < .7;
      camera.position.set(ENTRANCE[0], eye, ENTRANCE[1]);
      yaw = -.25;
      pitch = -.08;
      camera.fov = portrait ? 80 : 76;
      camera.updateProjectionMatrix(); orient();
    },
    sync() { const rotation = new T.Euler().setFromQuaternion(camera.quaternion, 'YXZ'); yaw = rotation.y; pitch = rotation.x; camera.updateProjectionMatrix(); },
    move(direction: MoveDirection, pressed: boolean) { if (pressed) touch.add(direction); else touch.delete(direction); request(); },
    zoom(factor: number) { camera.fov = T.MathUtils.clamp(camera.fov * factor, 42, 100); camera.updateProjectionMatrix(); request(); },
    update(dt: number) {
      if (!enabled) return false;
      let forward = Number(keys.has('KeyW') || keys.has('ArrowUp') || touch.has('forward')) - Number(keys.has('KeyS') || keys.has('ArrowDown') || touch.has('back'));
      let side = Number(keys.has('KeyD') || touch.has('right')) - Number(keys.has('KeyA') || touch.has('left'));
      const turning = Number(keys.has('ArrowLeft')) - Number(keys.has('ArrowRight'));
      if (turning) { yaw += turning * dt * 1.6; orient(); }
      const length = Math.hypot(forward, side); if (length > 1) { forward /= length; side /= length; }
      const speed = WALK_SPEED * Math.min(dt, .05);
      const next = moveOnFloor(camera.position.x, camera.position.z, (-Math.sin(yaw) * forward + Math.cos(yaw) * side) * speed, (-Math.cos(yaw) * forward - Math.sin(yaw) * side) * speed);
      camera.position.set(next.x, eye, next.z);
      return Boolean(length || turning);
    },
    dispose() {
      clear(); canvas.removeEventListener('pointerdown', onDown); canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp); canvas.removeEventListener('pointercancel', onUp); canvas.removeEventListener('wheel', wheel);
      window.removeEventListener('keydown', keyDown); window.removeEventListener('keyup', keyUp); window.removeEventListener('blur', clear); document.removeEventListener('visibilitychange', clear);
    },
  };
}
