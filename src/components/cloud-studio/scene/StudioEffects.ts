import * as T from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { SSAOPass } from 'three/addons/postprocessing/SSAOPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

/** Small, half-resolution contact shading; low quality bypasses it entirely. */
export function StudioEffects(renderer: T.WebGLRenderer, scene: T.Scene, camera: T.PerspectiveCamera) {
  const target = new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType, samples: 4 });
  const composer = new EffectComposer(renderer, target);
  renderer.shadowMap.autoUpdate = false;
  const beauty = new RenderPass(scene, camera), ao = new SSAOPass(scene, camera, 1, 1, 16), output = new OutputPass();
  ao.kernelRadius = .4; ao.minDistance = .0003; ao.maxDistance = .018;
  // Glass, mist and the sky must not act as opaque occluders in the normal pass.
  const renderAO = ao.render.bind(ao);
  ao.render = (renderer, write, read, dt, mask) => {
    const hidden: T.Object3D[] = [];
    scene.traverse(object => {
      if (object.visible && (object.name === 'Atmosphere' || object instanceof T.Mesh && !Array.isArray(object.material) && (object.material.transparent || object.material instanceof T.ShaderMaterial))) { object.visible = false; hidden.push(object); }
    });
    ao.ssaoMaterial.uniforms.cameraProjectionMatrix.value.copy(camera.projectionMatrix);
    ao.ssaoMaterial.uniforms.cameraInverseProjectionMatrix.value.copy(camera.projectionMatrixInverse);
    try { renderAO(renderer, write, read, dt, mask); } finally { hidden.forEach(object => { object.visible = true; }); }
  };
  composer.addPass(beauty);composer.addPass(ao);composer.addPass(output);
  let enabled = true, shadowUpdates=0, lastScale = 1;
  return {
    get shadowUpdates(){return shadowUpdates;},
    resize(width: number, height: number, low: boolean) {
      enabled = !low;
      // No full-screen multisample or depth buffers for the direct (low) path.
      // Release the large targets too when switching quality on a slower device.
      const scale = enabled ? renderer.getPixelRatio() : 1;
      if (scale !== lastScale) { composer.setPixelRatio(scale); lastScale = scale; }
      composer.setSize(enabled ? width : 1, enabled ? height : 1);
      if (enabled) ao.setSize(Math.max(1, Math.round(width * .65)), Math.max(1, Math.round(height * .65)));
    },
    render(updateShadows=true) {
      renderer.info.reset();
      if(updateShadows)renderer.shadowMap.needsUpdate=true;
      if(renderer.shadowMap.needsUpdate)shadowUpdates++;
      if (enabled) composer.render(); else renderer.render(scene, camera);
    },
    dispose() { beauty.dispose();ao.dispose();ao.ssaoMaterial.dispose();ao.noiseTexture.dispose();output.dispose();composer.dispose(); },
  };
}
