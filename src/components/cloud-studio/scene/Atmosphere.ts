import * as T from 'three';
import { Kit, random } from './kit';
import { PLACEMENT } from './layout';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';

export function Atmosphere(k: Kit, scene: T.Scene) {
  const group = new T.Group(); group.name = 'Atmosphere';
  RectAreaLightUniformsLib.init();
  const skyMaterial = k.ownMaterial(new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false,
    uniforms: { top: { value: new T.Color('#1354b5') }, bottom: { value: new T.Color('#a1e3ff') } },
    vertexShader: 'varying vec3 vPosition; void main(){vPosition=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader: 'uniform vec3 top; uniform vec3 bottom; varying vec3 vPosition; void main(){float h=smoothstep(-0.2,0.75,normalize(vPosition).y);gl_FragColor=vec4(mix(bottom,top,h),1.0);\n #include <tonemapping_fragment>\n #include <colorspace_fragment>\n}',
  }));
  const sky = new T.Mesh(k.geometry(new T.SphereGeometry(180, 24, 16)), skyMaterial); group.add(sky);
  const fog = new T.FogExp2('#bee4ff', .009); scene.fog = fog;
  const rand = random(79);
  const mountains = new T.Group(); group.add(mountains);
  const mountainDay = ['#3980a4', '#559fbd', '#96c4d7'].map(color=>new T.Color(color));
  const mountainMaterials = mountainDay.map(color => k.ownMaterial(new T.MeshBasicMaterial({color})));
  // Continuous mountain ridges descend into the cloud sea, with no floating bases.
  for (let layer = 0; layer < 3; layer++) {
    const positions: number[] = [], indices: number[] = [], vertexColors:number[]=[], segments = 384, bands = 32;
    for (let band = 0; band < bands; band++) for (let i = 0; i <= segments; i++) {
      const angle = i / segments * Math.PI * 2, radius = 63 + layer * 25 + band * 1.2;
      const crest = 8 + layer * 3 + Math.sin(angle * 5 + layer) * 6 + Math.sin(angle * 11 + layer * 2) * 3 + Math.sin(angle * 23) * .75;
      const profile=Math.sin(band/(bands-1)*Math.PI);
      const height=-65+(crest+65)*profile+Math.sin(angle*31+band*.8)*profile*1.3+Math.sin(angle*57+band*.65)*profile*.7;
      positions.push(Math.cos(angle) * radius, height, Math.sin(angle) * radius);
      const tint=.87+.08*profile+.035*Math.sin(angle*13+band*.8);vertexColors.push(tint*.98,tint,tint*.99);
      if (band < bands-1 && i < segments) {
        const a = band * (segments + 1) + i, b = a + segments + 1;
        indices.push(a, b, a + 1, a + 1, b, b + 1);
      }
    }
    const geometry = k.geometry(new T.BufferGeometry()); geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3)); geometry.setAttribute('color',new T.Float32BufferAttribute(vertexColors,3));geometry.setIndex(indices); geometry.computeVertexNormals();
    mountainMaterials[layer].side = T.DoubleSide;mountainMaterials[layer].vertexColors=true;
    mountainMaterials[layer].transparent=true;mountainMaterials[layer].depthWrite=false;
    mountainMaterials[layer].onBeforeCompile=shader=>{
      shader.vertexShader='varying float vRidgeHeight;\n'+shader.vertexShader;
      shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vRidgeHeight=position.y;');
      shader.fragmentShader='varying float vRidgeHeight;\n'+shader.fragmentShader;
      shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.a *= smoothstep(-65.0,-20.0,vRidgeHeight);');
    };
    const ridge=k.mesh(mountains, geometry, mountainMaterials[layer], [0, 0, 0]);ridge.renderOrder=-10-layer;
  }
  k.batch(mountains); mountains.traverse(object => { if (object instanceof T.Mesh) { object.castShadow = false; object.receiveShadow = false; } });
  const mist = k.texture((ctx, size) => {
    const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    gradient.addColorStop(0, 'rgba(255,255,255,0.65)'); gradient.addColorStop(.35, 'rgba(255,255,255,0.35)'); gradient.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gradient; ctx.fillRect(0, 0, size, size);
    for(let i=0;i<8;i++){const x=size*(.2+rand()*.6),y=size*(.3+rand()*.4),r=size*(.16+rand()*.16);const lobe=ctx.createRadialGradient(x,y,0,x,y,r);lobe.addColorStop(0,'rgba(255,255,255,.32)');lobe.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=lobe;ctx.fillRect(x-r,y-r,r*2,r*2);}
    const mask=ctx.createRadialGradient(size/2,size/2,size*.22,size/2,size/2,size*.49);mask.addColorStop(0,'white');mask.addColorStop(1,'transparent');ctx.globalCompositeOperation='destination-in';ctx.fillStyle=mask;ctx.fillRect(0,0,size,size);ctx.globalCompositeOperation='source-over';
  }, 128);
  const cloudMaterial = k.ownMaterial(new T.SpriteMaterial({ map: mist, color: '#f4eedc', transparent: true, opacity: .55, depthWrite: false, fog: true }));
  const clouds: T.Sprite[] = [];
  for (let i = 0; i < 38; i++) {
    const cloud = new T.Sprite(cloudMaterial), angle = i / 38 * Math.PI * 2, radius = 8 + rand() * 25;
    cloud.position.set(Math.cos(angle) * radius, -1.7 - rand() * 2, Math.sin(angle) * radius);
    cloud.scale.set(10 + rand() * 14, 4 + rand() * 4, 1); cloud.userData.originX = cloud.position.x; group.add(cloud); clouds.push(cloud);
  }
  const sun = new T.DirectionalLight('#ffe6c7', 3.8); sun.position.set(-12, 20, 10);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -19, right: 19, top: 18, bottom: -18, near: 1, far: 65 });
  sun.shadow.radius=1.15;sun.shadow.blurSamples=8;sun.shadow.normalBias = .025; sun.shadow.bias = -.0001; sun.shadow.camera.updateProjectionMatrix();
  const hemi = new T.HemisphereLight('#c5d7de', '#76634d', .7);
  const rim = new T.DirectionalLight('#d6e6ed', .6); rim.position.set(9, 7, -8);
  const deskLight = new T.PointLight('#ffc883', 0, 5, 2); deskLight.position.set(-5.45+PLACEMENT.library[0],1.46,-2.7);
  const terraceLight = new T.PointLight('#ffc883', 0, 5, 2); terraceLight.position.set(8.08+PLACEMENT.tea[0],.55,4.35+PLACEMENT.tea[1]);
  const terraceBackLight = new T.PointLight('#ffc883',0,5,2);terraceBackLight.position.set(7.9+PLACEMENT.tea[0],.75,-3.3+PLACEMENT.tea[1]);
  const interior = new T.SpotLight('#ffd29a', 65, 12, .98, .9, 2);interior.position.set(0,2.85,-5.5);interior.target.position.set(-.8,.8,-5.35);
  const productLight=new T.SpotLight('#ffd9ab',0,10,.95,.9,2);productLight.position.set(8.3,2.85,-.5);productLight.target.position.set(8.35,.8,-2);
  const pendantFill = [[0,-5.5],[-8.5,-.5],[8.3,-.5]].map(([x,z]) => { const light = new T.PointLight('#ffd9ab',0,5,2);light.position.set(x,2.8,z);group.add(light);return light; });
  const libraryLight = new T.SpotLight('#ffdaa8',0,11,1,.85,2);libraryLight.position.set(-8.5,2.85,-.5);libraryLight.target.position.set(-8.7,.8,-1.6);group.add(libraryLight,libraryLight.target);
  const teaFill = new T.PointLight('#ffd9ab',0,6,2);teaFill.position.set(8.8,2.1,8.2);group.add(teaFill);
  // A quiet pool of reflected light shapes the stone without flattening all courtyard walls.
  const courtFill = new T.SpotLight('#bdcfc8',0,8,.62,.9,2);courtFill.position.set(-.5,3.5,4);courtFill.target.position.set(1.7,.8,1.2);group.add(courtFill,courtFill.target);
  const waterBounce=new T.PointLight('#ddccab',0,6.5,2);waterBounce.position.set(-1.4,2.7,5.7);group.add(waterBounce);
  interior.castShadow=true;interior.shadow.mapSize.set(1024,1024);interior.shadow.bias=-.0002;interior.shadow.normalBias=.025;interior.shadow.radius=1.4;interior.shadow.blurSamples=8;
  const windowLight=new T.RectAreaLight('#ffebcf',1.6,8,2.3);windowLight.position.set(0,2.1,-2.5);windowLight.lookAt(-.6,1.4,-7);group.add(windowLight);
  const bounce=new T.PointLight('#e4be8e',0,11,2);bounce.position.set(-.8,2.1,-7);group.add(bounce);
  group.add(sun, hemi, rim, deskLight, terraceLight, terraceBackLight, interior, interior.target, productLight, productLight.target);
  const lampGlow=k.ownMaterial(new T.SpriteMaterial({map:mist,color:'#ffc175',transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}));
  const pendantGlows:T.Sprite[]=[];
  for(const [x,y,z,scale] of [[0,2.8,-5.5,.7],[8.3,2.8,-.5,.7],[-8.5,2.8,-.5,.7],[-9.65,1.48,-2.7,.5],[10.38,.52,10.05,.5],[10.2,.65,2.4,.7]]){const glow=new T.Sprite(lampGlow);glow.position.set(x,y,z);glow.scale.setScalar(scale);group.add(glow);if(y>2.6)pendantGlows.push(glow);}
  const glow = k.ownMaterial(new T.SpriteMaterial({
    map: mist, color: '#ffab46', transparent:true, opacity:0, depthWrite:false, blending:T.AdditiveBlending,
  }));
  for (const [x,y,z] of [[-1.49,2.52,10.36],[1.49,2.52,10.36],[-5.18,2.42,2.72],[5.18,2.42,2.72],[-2.2,2.72,-2.53],[2.2,2.72,-2.53],[-8.5,2.5,6],[-5.2,2.5,4.1],[-1.27,1.85,7.9]]) {
    const halo = new T.Sprite(glow);
    halo.position.set(x,y,z); halo.scale.setScalar(1.55);group.add(halo);
  }
  let mix = 0;
  const colors = {
    dayTop: new T.Color('#1354b5'), nightTop: new T.Color('#080e32'), dayBottom: new T.Color('#a1e3ff'), nightBottom: new T.Color('#385797'),
    dayFog: new T.Color('#bee4ff'), nightFog: new T.Color('#213940'), dayCloud: new T.Color('#f2f1e7'), nightCloud: new T.Color('#718e9a'),
    sunDay:new T.Color('#ffe6c7'),sunNight:new T.Color('#94c3ff'),
    floorBounceDay: new T.Color('#b9a88d'), floorBounceNight: new T.Color('#76634d'),
  };
  return { group, sun, interior,
    setPanorama(enabled: boolean) {
      sky.visible = mountains.visible = !enabled;
      for (const cloud of clouds) cloud.visible = !enabled;
    },
    get nightMix(){return mix;},
    update(time: number, night: boolean, dt: number, enclosed: boolean) {
      mix = T.MathUtils.damp(mix, night ? 1 : 0, 3.5, dt);lampGlow.opacity=mix*.24;glow.opacity=mix*.38;pendantGlows.forEach(glow=>{glow.visible=enclosed;});
      skyMaterial.uniforms.top.value.copy(colors.dayTop).lerp(colors.nightTop, mix);
      skyMaterial.uniforms.bottom.value.copy(colors.dayBottom).lerp(colors.nightBottom, mix);
      fog.color.copy(colors.dayFog).lerp(colors.nightFog, mix);
      cloudMaterial.color.copy(colors.dayCloud).lerp(colors.nightCloud, mix);
      cloudMaterial.opacity=T.MathUtils.lerp(.42,.2,mix);
      mountainMaterials.forEach((material,index)=>material.color.copy(mountainDay[index]).lerp(colors.nightFog,mix*.85));
      sun.intensity = T.MathUtils.lerp(4.4, .82, mix); sun.color.copy(colors.sunDay).lerp(colors.sunNight,mix);
      hemi.intensity = T.MathUtils.lerp(enclosed ? 1.12 : 1.03, .56, mix);
      hemi.groundColor.copy(enclosed ? colors.floorBounceDay : colors.floorBounceNight).lerp(colors.floorBounceNight, mix);
      rim.intensity = T.MathUtils.lerp(.7, .92, mix);
      deskLight.intensity = mix * 5; terraceLight.intensity = mix * 2.2;terraceBackLight.intensity=mix*2.4;teaFill.intensity=mix*7;courtFill.intensity=1.8+mix*82;waterBounce.intensity=mix*3.5;libraryLight.intensity=2+mix*20;productLight.intensity=1+mix*17;windowLight.intensity=.75*(1-mix);bounce.intensity=mix*3;
      pendantFill.forEach(light => { light.visible = enclosed; light.intensity = mix * 5.7; });
      interior.intensity = 3 + mix * 19;interior.castShadow=mix>=.5;sun.castShadow=mix<.5;
      scene.environmentIntensity=T.MathUtils.lerp(.21,.075,mix);
      k.palette.glow.emissiveIntensity = 1 + mix * 1.6; k.palette.mint.emissiveIntensity = .1 + mix*.4;
      clouds.forEach((cloud, i) => { cloud.position.x = cloud.userData.originX + Math.sin(time * .045 + i) * 1.4; });
      return Math.abs(mix - (night ? 1 : 0)) > .002;
    },
  };
}
