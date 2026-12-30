import * as T from 'three';
import { Kit } from './kit';
import { Planting, Shrubbery } from './Planting';
import { furnish } from './RoomObjects';
import { stations, type Station } from '../workbench';
import type { Point } from '../config';

export const anchors: Record<Station,Point> = {
  towns: [.26,.082,.60], agents: [-.89,.284,-.31], products: [.05,.275,.029], library: [-.79,.081,.59],
  community: [1.825,.761,-.837], terrace: [1.108,.16,.085],
};

export type DeskState = { lift?: number; still: boolean; night: boolean; station: Station | null };
type Lens = { pan: number; pitch: number; zoom: number };
const home: Lens = { pan: 0, pitch: 0, zoom: 1 };
const clamp = T.MathUtils.clamp;

// Position and aim are independent so a chosen object remains next to the reading panel.
export function deskPose(aspect:number, lens:Lens = home, focus: Station | null = null) {
  const narrow = clamp((1.6-aspect)/1.05,0,1);
  const fov = 39+11*narrow;
  const pan = lens.pan, yaw = (.52-.4*narrow)*pan;
  const aim = new T.Vector3(pan*(.57+.91*narrow),.45-.093*narrow-.035*lens.pitch,0);
  const distance = (2.84-.08*narrow)/lens.zoom;
  const eye = new T.Vector3(
    aim.x - distance*Math.sin(yaw), aim.y + (.94+.64*lens.pitch)/lens.zoom, distance*Math.cos(yaw)
  );
  if (focus) {
    aim.set(...anchors[focus]);
    const left = focus==='agents' || focus==='library';
    const height = focus==='library' ? 1.24 : focus==='community' ? .1 : .54;
    eye.copy(aim).add(new T.Vector3(left ? .34 : -.31,height,focus==='library' ? 1.05 : 1.63));
    if(aspect>.8) aim.x += (left ? 1 : -1)*clamp(.24*aspect,.35,.68);
    else aim.y -= .34;
  }
  return { eye, aim, fov };
}

// Respect occlusion by testing the closest solid mesh, including inert furniture.
export function pickedStation(hit:T.Object3D | null): Station | null {
  for (let part=hit; part; part=part.parent) {
    if (stations.includes(part.userData.station)) return part.userData.station;
  }
  return null;
}

export function mountTimberRoom(host:HTMLElement, state:DeskState, ready:()=>void, fail:()=>void, visit:(id:Station)=>void) {
  const canvas=host.querySelector('canvas')!;
  const renderer=new T.WebGLRenderer({canvas, antialias:true, alpha:false});
  const k=new Kit(), scene=new T.Scene();
  const camera=new T.PerspectiveCamera(39,1,.035,32);
  const pins=stations.map(id=>({
    node:host.querySelector<HTMLButtonElement>(`[data-object="${id}"]`)!,
    anchor:new T.Vector3(...anchors[id]), projected:new T.Vector3(),
  }));
  const loader=new T.TextureLoader();
  let disposed=false, raf=0, previous=0, elapsed=0, first=true;
  function wake() {
    if(!disposed && !raf && !document.hidden) raf=requestAnimationFrame(draw);
  }
  const picture=(src:string)=>{
    const map=loader.load(src,wake,undefined,fail);
    map.colorSpace=T.SRGBColorSpace;
    map.anisotropy=4;
    k.textures.add(map);
    return map;
  };
  const valley = (name:string)=>{
    const map=picture('/images/summit/'+name+'.webp');
    map.repeat.set(.57,.57); map.offset.set(.005,.08);
    return map;
  };
  const windows = new Map<boolean, T.Texture>();
  function view(night: boolean) {
    let texture = windows.get(night);
    if (!texture) {
      texture = valley(night ? 'starlight' : 'trail');
      windows.set(night, texture);
    }
    return texture;
  }
  const outside = k.ownMaterial(new T.MeshBasicMaterial({map:view(state.night),toneMapped:false}));
  const landscape=k.mesh(scene,k.geometry(new T.PlaneGeometry(15,8.44)),outside,[0,.08,-6]);
  landscape.castShadow=landscape.receiveShadow=false;
  k.prepareMaterials();
  const {room,tea,glider,frame,roof}=furnish(k,picture);
  scene.add(room);
  const plants=Shrubbery(k,[[0,0,0,.53],[.051,.01,.02,.37],[-.06,.01,.09,.29]]);
  const herbs=Planting(k,[[0,0,0,.354],[.062,0,-.02,.28]]);
  herbs.position.set(-.44,.313,-.926);
  scene.add(herbs);
  k.mesh(scene,k.geometry(new T.CylinderGeometry(.123,.09,.16,32)),k.palette.clay,[-.44,.241,-.926]);
  plants.position.set(1.666,.246,-.031);
  scene.add(plants);
  k.mesh(scene,k.geometry(new T.CylinderGeometry(.186,.138,.245,48)),k.palette.clay,[1.666,.124,-.031]);
  k.mesh(scene,k.cylinder,k.palette.wood,[1.666,.25,-.031],[.175,.008,.175]);
  const sun=new T.DirectionalLight(0xffedc6,3.8);
  sun.position.set(.98,2.28,-2.96);
  sun.castShadow=true;
  sun.shadow.mapSize.set(1024,1024);
  Object.assign(sun.shadow.camera,{left:-2.56,right:2.56,bottom:-1.88,top:2.05,near:.1,far:8});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias=.003; sun.shadow.bias=-.00022;
  sun.shadow.radius=3;
  const sky=new T.HemisphereLight(0xf2f7ff,0xffca95,1.94);
  const bounce=new T.DirectionalLight(0xffe7cc,1.1);
  bounce.position.set(-2,2,3);
  const deskLight=new T.PointLight(0xffad55,1.1,2.35);
  const overhead=new T.PointLight(0xffc77f,1.3,3.14);
  deskLight.position.set(.976,.6,-.127); overhead.position.set(-.685,1.06,-.53);
  scene.add(sun,sky,bounce,deskLight,overhead);
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFShadowMap;
  renderer.shadowMap.autoUpdate=false;
  renderer.shadowMap.needsUpdate=true;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let settings=state;
  const paused=()=>settings.still || motion.matches;
  function light(night:boolean) {
    outside.map=view(night);
    sun.color.set(night ? 0xa1beff : 0xffe7b5);
    sun.intensity=night ? .75 : 4.1;
    sky.color.set(night ? 0xb4d1ff : 0xf6f9ff);
    sky.intensity=night ? .59 : 1.82;
    bounce.intensity=night ? .27 : .98;
    deskLight.intensity=night ? 1.04 : .28;
    overhead.intensity=night ? 2.32 : .83;
    scene.background=new T.Color(night ? '#101d3c' : '#b4d9ff');
  }
  light(state.night);
  const lens={...home}, aim=new T.Vector3(0,.424,0);
  const target=new T.Vector3();
  let hover=0, w=1, h=1, separation=0, glide=0;
  camera.position.set(.46,1.24,3.18);
  function draw(now:number) {
    raf=0;
    if (disposed || document.hidden) return;
    const stop=paused();
    const resting=!drag && !settings.station && !stop && elapsed>1.2 && camera.position.distanceToSquared(target)<.000001;
    if (resting && now-previous<1000/24-1) { wake(); return; }
    const dt=previous ? Math.min(.08,(now-previous)/1000) : .016;
    previous=now;
    if(!stop) elapsed+=dt;
    const pose = deskPose(camera.aspect,{...lens,pan:lens.pan+(stop?0:hover)},settings.station);
    const factor=stop ? 1 : 1-Math.exp(-dt*(settings.station ? 5.6 : 7));
    target.copy(pose.eye);
    camera.position.lerp(target,factor);
    aim.lerp(pose.aim,factor);
    camera.lookAt(aim);
    camera.updateMatrixWorld();
    const pouring=tea.update(elapsed,dt,stop);
    // Keep the full-scale desk in sync with the hand-held teaching model.
    const lift = settings.lift ?? 0;
    const flight = Number(settings.station === 'towns');
    const moving = Math.abs(lift-separation) + Math.abs(flight-glide) > .001;
    if (moving || pouring) renderer.shadowMap.needsUpdate=true;
    separation = moving ? T.MathUtils.lerp(separation,lift,factor) : lift;
    glide = moving ? T.MathUtils.lerp(glide,flight,factor) : flight;
    frame.position.y = separation*.72;
    roof.position.y = separation*1.95;
    glider.position.y=.003+.21*glide;
    glider.rotation.set(.13*glide,-.63-.65*glide,-.17*glide);
    herbs.rotation.z=stop ? 0 : .045*Math.sin(elapsed*1.27+.8);
    plants.rotation.z=stop ? 0 : .032*Math.sin(elapsed*1.4);
    renderer.render(scene,camera);
    for(const {node,anchor,projected} of pins) {
      projected.copy(anchor).project(camera);
      const x=(projected.x+1)*w*.5, y=(1-projected.y)*h*.5;
      const compact=w/h<=1.5 || w<=810;
      const margin=compact ? 24 : 45;
      const visible=x>margin && x<w-margin && y>(compact?80:102) && y<h-(compact?104:52);
      if (node.hidden===visible) node.hidden=!visible;
      if (visible && !compact) {
        node.toggleAttribute('data-above',y>h-110);
        node.style.setProperty('--nudge', (clamp(x,77,w-77)-x).toFixed(1)+'px');
      }
      if(visible) node.style.transform=`translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) translate(-50%,-50%)`;
    }
    if(first) { first=false; ready(); }
    if(!stop && (!settings.station || pouring || moving || camera.position.distanceToSquared(pose.eye)+aim.distanceToSquared(pose.aim)>.000001)) wake();
  }
  function resize() {
    w=host.clientWidth || 1; h=host.clientHeight || 1;
    camera.aspect=w/h;
    camera.fov=deskPose(camera.aspect).fov;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.7,Math.sqrt(2800000/(w*h))));
    renderer.setSize(w,h,false);
    wake();
  }
  const resizeObserver=new ResizeObserver(resize);
  resizeObserver.observe(host);
  resize();
  const ray=new T.Raycaster();
  let drag: {id:number;x:number;y:number;pan:number;pitch:number;moved:boolean} | null=null;
  function down(e:PointerEvent){
    if(!e.isPrimary || e.button!==0) return;
    canvas.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,pan:lens.pan+(paused()?0:hover),pitch:lens.pitch,moved:false};
    hover=0;
  }
  function move(e:PointerEvent) {
    if(drag && drag.id===e.pointerId) {
      drag.moved ||= Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>6;
      if(!drag.moved) return;
      lens.pan=clamp(drag.pan+(drag.x-e.clientX)/w*1.53,-1,1);
      lens.pitch=clamp(drag.pitch+(e.clientY-drag.y)/h*2.12,-1,1);
    } else if(!drag && e.pointerType==='mouse') hover=(e.clientX/w-.5)*.128;
    wake();
  }
  function pick(e:PointerEvent) {
    if(!drag || drag.moved || drag.id!==e.pointerId || settings.station) return;
    ray.setFromCamera(new T.Vector2(e.offsetX/w*2-1,1-e.offsetY/h*2),camera);
    const hit=ray.intersectObjects(scene.children,true).find(({object})=>object instanceof T.Mesh && !object.userData.decorative);
    const id=pickedStation(hit?.object ?? null);
    if (id) visit(id);
  }
  function up(){drag=null; hover=0; wake();}
  function zoom(by:number) {
    if(by===0) { Object.assign(lens,home); hover=0; }
    else lens.zoom=clamp(lens.zoom*by,.87,1.52);
    wake();
  }
  function wheel(e:WheelEvent){
    if(e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    zoom(Math.exp(-clamp(e.deltaY,-100,100)*.00135));
  }
  const events=new AbortController();
  const options={signal:events.signal};
  canvas.addEventListener('pointerdown',down,options);
  canvas.addEventListener('pointermove',move,options);
  canvas.addEventListener('pointerup',pick,options);
  canvas.addEventListener('lostpointercapture',up,options);
  canvas.addEventListener('pointerleave',up,options);
  canvas.addEventListener('wheel',wheel,{...options,passive:false});
  canvas.addEventListener('webglcontextlost',fail,options);
  motion.addEventListener('change',wake,options);
  document.addEventListener('visibilitychange',()=>{
    cancelAnimationFrame(raf); raf=previous=0; wake();
  },options);
  if(state.station==='terrace') tea.pourTea();
  return {
    zoom,
    sync(next:DeskState) {
      if(next.night!==settings.night) light(next.night);
      if(next.station!==settings.station && next.station==='terrace') { tea.resetTea(); tea.pourTea(); }
      settings=next; wake();
    },
    dispose() {
      disposed=true;
      cancelAnimationFrame(raf);
      events.abort(); resizeObserver.disconnect();
      scene.traverse(node=>{ if(node instanceof T.InstancedMesh) node.dispose(); });
      sun.shadow.dispose(); k.dispose(); renderer.dispose();
    },
  };
}
