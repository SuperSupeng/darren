import * as T from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { Kit } from './kit';

export { POND_WATER_LEVEL as WATER_LEVEL } from './gardenPlan';
import { POND_WATER_LEVEL as WATER_LEVEL } from './gardenPlan';

const waterShader = {
  name: 'GardenWater',
  uniforms: {
    ...T.UniformsLib.fog,
    color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null },
    depthColor: { value: null }, surfaceNormal: { value: null },
    reflectionTexel: { value: new T.Vector2(1 / 512, 1 / 512) }, nightMix: { value: 0 }, gardenTime: { value: 0 },
  },
  vertexShader: /* glsl */`
    uniform mat4 textureMatrix;
    varying vec4 reflectionPosition;
    varying vec2 surfaceUv;
    varying vec3 worldPosition;
    #include <common>
    #include <fog_pars_vertex>
    #include <logdepthbuf_pars_vertex>
    void main() {
      reflectionPosition = textureMatrix * vec4(position, 1.0);
      surfaceUv = uv;
      worldPosition = (modelMatrix * vec4(position, 1.0)).xyz;
      vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
      gl_Position = projectionMatrix * mvPosition;
      #include <fog_vertex>
      #include <logdepthbuf_vertex>
    }
  `,
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse;
    uniform sampler2D depthColor;
    uniform sampler2D surfaceNormal;
    uniform vec2 reflectionTexel;
    uniform float nightMix;
    uniform float gardenTime;
    varying vec4 reflectionPosition;
    varying vec2 surfaceUv;
    varying vec3 worldPosition;
    #include <common>
    #include <fog_pars_fragment>
    #include <logdepthbuf_pars_fragment>
    void main() {
      #include <logdepthbuf_fragment>
      vec4 bed = texture2D(depthColor, surfaceUv);
      float depth = clamp(bed.a * 2.0 - 1.0, 0.0, 1.0);
      vec2 ripple = texture2D(surfaceNormal, surfaceUv).rg * 2.0 - 1.0;
      // Short wind waves ride across the long swell. Reuse the cached mirror image.
      vec2 p = worldPosition.xz;
      float swell = sin(dot(p,vec2(3.0,8.2)) + gardenTime*1.85);
      float wind = cos(dot(p,vec2(-7.1,18.3)) + swell*1.4 - gardenTime*3.2);
      float ring = length(p - vec2(-0.77,3.8));
      float crest = ring - mod(gardenTime*.36,1.46);
      float rippleBand = exp(-crest*crest*38.0) * (1.0-smoothstep(.4,1.42,ring));
      ripple += vec2(.14*swell,.19*wind) + vec2(.23,.31)*cos(crest*44.0)*rippleBand;
      vec2 projected = reflectionPosition.xy / reflectionPosition.w;
      projected += ripple * 0.022 * mix(0.35, 1.0, depth);
      projected = clamp(projected, reflectionTexel * 2.0, vec2(1.0) - reflectionTexel * 2.0);
      // A narrow, fixed filter softens architectural edges without turning them into an unrecognizable wash.
      vec2 blur = reflectionTexel * 1.05;
      vec3 reflected = texture2D(tDiffuse, projected).rgb * 0.56;
      reflected += texture2D(tDiffuse, projected + vec2(blur.x, 0.0)).rgb * 0.11;
      reflected += texture2D(tDiffuse, projected - vec2(blur.x, 0.0)).rgb * 0.11;
      reflected += texture2D(tDiffuse, projected + vec2(0.0, blur.y)).rgb * 0.11;
      reflected += texture2D(tDiffuse, projected - vec2(0.0, blur.y)).rgb * 0.11;
      vec3 view = normalize(cameraPosition - worldPosition);
      vec3 normal = normalize(vec3(ripple.x * 0.3, 1.0, ripple.y * 0.3));
      float grazing = 1.0 - clamp(dot(view, normal), 0.0, 1.0);
      float fresnel = (0.20 + 0.43 * grazing * grazing) * mix(0.24, 1.0, depth);
      vec3 submerged = bed.rgb * mix(1.08, 0.19, nightMix);
      vec3 water = mix(submerged, reflected * vec3(0.89, 0.98, 0.94), fresnel);
      water += vec3(.08,.20,.18) * depth * (.14 + .6*rippleBand + .55*smoothstep(.86,1.0,swell*wind)) * (1.0-.64*nightMix);
      gl_FragColor = vec4(water, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      #include <fog_fragment>
    }
  `,
};

/** One cached planar reflection; geometry and painted textures belong to Kit, the target/material to Reflector. */
export function createGardenWater(k: Kit, outline: T.Vector2[]) {
  const bounds = new T.Box2().setFromPoints(outline), span = bounds.getSize(new T.Vector2());
  const smooth = (t: number) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  const hash = (x: number, y: number) => { const h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return h - Math.floor(h); };
  const noise = (x: number, y: number) => {
    const ix = Math.floor(x), iy = Math.floor(y), u = smooth(x - ix), v = smooth(y - iy);
    return T.MathUtils.lerp(T.MathUtils.lerp(hash(ix, iy), hash(ix + 1, iy), u), T.MathUtils.lerp(hash(ix, iy + 1), hash(ix + 1, iy + 1), u), v);
  };
  const segments = outline.slice(0, -1).map((p, i) => {
    const next = outline[i + 1], x = p.x, z = -p.y, dx = next.x - x, dz = -next.y - z;
    return { x, z, dx, dz, length2: Math.max(1e-10, dx * dx + dz * dz) };
  });
  const depthColor = k.texture((ctx, size) => {
    const image = ctx.createImageData(size, size), shallow = [101, 119, 101], deep = [55, 86, 75];
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const wx = bounds.min.x + x / (size - 1) * span.x, wz = -bounds.max.y + y / (size - 1) * span.y;
      let distance2 = Infinity;
      for (const edge of segments) {
        const t = T.MathUtils.clamp(((wx - edge.x) * edge.dx + (wz - edge.z) * edge.dz) / edge.length2, 0, 1);
        const dx = wx - edge.x - edge.dx * t, dz = wz - edge.z - edge.dz * t;
        distance2 = Math.min(distance2, dx * dx + dz * dz);
      }
      const distance = Math.sqrt(distance2), depth = smooth((distance - .02) / (.5 + noise(wx * .8, wz * .9) * .19));
      const mottling = 1 + (noise(wx * 1.17 + 9, wz * .82 - 3) - .5) * .13 + (noise(wx * 3.2 - wz, wz * 2.7) - .5) * .03;
      const shore = .92 + smooth(distance / .1) * .08, offset = (y * size + x) * 4;
      // Submerged gravel is confined to the shallow shelf; the deeper pool remains quiet.
      const cellX = Math.floor(wx * 15), cellZ = Math.floor(wz * 15), seed = hash(cellX, cellZ);
      const centerX = (cellX + .22 + hash(cellX + 9, cellZ) * .56) / 15;
      const centerZ = (cellZ + .22 + hash(cellX, cellZ + 7) * .56) / 15;
      const radius = .012 + seed * .019, d = Math.hypot((wx - centerX) * 1.2, wz - centerZ);
      const pebble = d < radius ? .79 + smooth(d / radius) * .24 : 1;
      const shelfDetail = T.MathUtils.lerp(1, pebble, Math.pow(1 - depth, 2) * (.45 + noise(wx * 1.4, wz * 1.3) * .5));
      for (let channel = 0; channel < 3; channel++) image.data[offset + channel] = T.MathUtils.lerp(shallow[channel], deep[channel], depth) * mottling * shore * shelfDetail;
      // Alpha stores optical depth; the shader itself is fully opaque, so the floor can never show through.
      image.data[offset + 3] = 128 + depth * 127;
    }
    ctx.putImageData(image, 0, 0);
  }, 384); depthColor.flipY = false;
  const surfaceNormal = k.texture((ctx, size) => {
    const image = ctx.createImageData(size, size), step = 1 / size;
    const height = (u: number, v: number) => {
      const a = noise(u * 3.1 + 7, v * 2.7 - 2) - .5, b = noise(u * 2.3 - 5, v * 3.3 + 4) - .5;
      return noise(u * 5.1 + a * 1.7, v * 8.2 + b * 1.5) * .67
        + noise(u * 13.7 + v * 7.1 + 3, v * 11.3 - u * 5.7) * .24
        + noise(u * 31.3 - v * 9.7, v * 28.7 + u * 11.3) * .09;
    };
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const u = x / size, v = y / size, index = (y * size + x) * 4;
      image.data[index] = 128 + (height(u + step, v) - height(u - step, v)) * 290;
      image.data[index + 1] = 128 + (height(u, v + step) - height(u, v - step)) * 290;
      image.data[index + 2] = 255; image.data[index + 3] = 255;
    }
    ctx.putImageData(image, 0, 0);
  }, 256); surfaceNormal.colorSpace = T.NoColorSpace; surfaceNormal.flipY = false;

  // Reflector derives its plane from local +Z: rotate the object, never the underlying XY geometry.
  const geometry = k.geometry(new T.ShapeGeometry(new T.Shape(outline), 24));
  const uv = geometry.getAttribute('uv'), positions = geometry.getAttribute('position');
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (positions.getX(i) - bounds.min.x) / span.x, (bounds.max.y - positions.getY(i)) / span.y);
  geometry.computeBoundingSphere();
  const surface = new Reflector(geometry, { textureWidth: 512, textureHeight: 512, multisample: 0, clipBias: .003, shader: waterShader });
  surface.name = 'GardenWater'; surface.rotation.x = -Math.PI / 2; surface.position.y = WATER_LEVEL;
  surface.castShadow = false; surface.receiveShadow = false; surface.userData.decorative = true;
  const material = surface.material as T.ShaderMaterial;
  material.fog = false;
  // Assign after construction so UniformsUtils does not clone Kit-owned texture resources.
  material.uniforms.depthColor.value = depthColor; material.uniforms.surfaceNormal.value = surfaceNormal;
  const target = surface.getRenderTarget(); target.texture.name = 'CachedGardenReflection';
  target.texture.generateMipmaps = false;

  const capture = surface.onBeforeRender;
  const lastPosition = new T.Vector3(), lastQuaternion = new T.Quaternion(), lastProjection = new T.Matrix4();
  const position = new T.Vector3(), quaternion = new T.Quaternion(), worldNormal = new T.Vector3(), waterPosition = new T.Vector3();
  const frustum = new T.Frustum(), viewProjection = new T.Matrix4(), worldSphere = new T.Sphere(), savedViewport = new T.Vector4();
  let mainCamera: T.Camera | undefined, disposed = false, busy = false, pending = false, forced = true, captured = false;
  let nightMix = 0, capturedNight = -1, lastCapture = -Infinity, revision = 0, capturedRevision = -1;
  let enclosed = false, compact = false, lowQuality = false, resolution = 512;
  surface.userData.reflectionUpdates = 0; surface.userData.reflectionSize = resolution;

  function visibleToCamera() {
    if (!mainCamera || disposed || !surface.visible) return false;
    viewProjection.multiplyMatrices(mainCamera.projectionMatrix, mainCamera.matrixWorldInverse);
    frustum.setFromProjectionMatrix(viewProjection);
    worldSphere.copy(geometry.boundingSphere!).applyMatrix4(surface.matrixWorld);
    return frustum.intersectsSphere(worldSphere);
  }

  surface.onBeforeRender = function (renderer, scene, camera, drawGeometry, drawMaterial, drawGroup) {
    // SSAO uses an override material; a reflected camera must never start another reflection.
    if (disposed || busy || scene.overrideMaterial || mainCamera && camera !== mainCamera) return;
    mainCamera = camera; pending = false;
    position.setFromMatrixPosition(camera.matrixWorld); quaternion.setFromRotationMatrix(camera.matrixWorld);
    waterPosition.setFromMatrixPosition(surface.matrixWorld); worldNormal.set(0, 0, 1).transformDirection(surface.matrixWorld);
    if (worldNormal.dot(position.clone().sub(waterPosition)) <= 0) return;
    const distance2 = position.distanceToSquared(lastPosition), angle = captured ? quaternion.angleTo(lastQuaternion) : Math.PI;
    const cameraDirty = distance2 > .000001 || angle > .0002 || !camera.projectionMatrix.equals(lastProjection);
    const dirty = forced || !captured || cameraDirty || Math.abs(nightMix - capturedNight) > .0001 || capturedRevision !== revision;
    if (!dirty) return;
    const now = performance.now(), interval = 1000 / (compact || lowQuality ? 12 : 20);
    if (!forced && captured && distance2 < 4 && angle < .35 && now - lastCapture < interval) { pending = true; return; }

    const previousTarget = renderer.getRenderTarget(), cubeFace = renderer.getActiveCubeFace(), mipLevel = renderer.getActiveMipmapLevel();
    const shadowAutoUpdate = renderer.shadowMap.autoUpdate, shadowNeedsUpdate = renderer.shadowMap.needsUpdate, xrEnabled = renderer.xr.enabled;
    const previousVisibility = surface.visible; renderer.getCurrentViewport(savedViewport);
    busy = true;
    try {
      // Reflector only disables autoUpdate; explicitly prevent a pending shadow refresh from running twice.
      renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = false;
      capture.call(surface, renderer, scene, camera, drawGeometry, drawMaterial, drawGroup);
      lastPosition.copy(position); lastQuaternion.copy(quaternion); lastProjection.copy(camera.projectionMatrix);
      capturedNight = nightMix; capturedRevision = revision; lastCapture = now; captured = true; forced = false;
      surface.userData.reflectionUpdates++;
    } finally {
      surface.visible = previousVisibility; renderer.xr.enabled = xrEnabled;
      renderer.shadowMap.autoUpdate = shadowAutoUpdate; renderer.shadowMap.needsUpdate = shadowNeedsUpdate;
      renderer.setRenderTarget(previousTarget, cubeFace, mipLevel); renderer.state.viewport(savedViewport);
      busy = false;
    }
  };

  return {
    surface,
    setTime(seconds: number) { material.uniforms.gardenTime.value = seconds; },
    get pending() { return pending && visibleToCamera(); },
    setLight(mix: number) {
      const next = T.MathUtils.clamp(mix, 0, 1);
      if (Math.abs(next - nightMix) > .15) forced = true;
      nightMix = next; material.uniforms.nightMix.value = next;
    },
    setView(nextEnclosed: boolean, low: boolean, mobile: boolean) {
      if (disposed) return;
      if (enclosed !== nextEnclosed || compact !== mobile || lowQuality !== low) { revision++; forced = true; }
      enclosed = nextEnclosed; compact = mobile; lowQuality = low;
      const size = low || mobile ? 256 : 512;
      if (size !== resolution) {
        resolution = size; target.setSize(size, size); material.uniforms.reflectionTexel.value.set(1 / size, 1 / size);
        surface.userData.reflectionSize = size; captured = false;
      }
    },
    dispose() {
      if (disposed) return;
      disposed = true; pending = false; mainCamera = undefined;
      surface.onBeforeRender = () => {};
      surface.dispose(); // Owns only its render target and ShaderMaterial; Kit owns geometry and CanvasTextures.
    },
  };
}
