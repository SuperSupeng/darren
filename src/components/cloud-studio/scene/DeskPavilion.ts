import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Kit, random } from './kit';
import { createGardenPine } from './GardenPine';

// A teaching maquette, not a reconstruction of the temple in Guanmu.
// Three static batches separate at the bearing faces of posts and beams.
export function makeFrame(k: Kit) {
  const base = new T.Group(), frame = new T.Group(), roof = new T.Group();
  const wood = k.material('#aa5e31'), trim = k.material('#69351f'), gold = k.material('#e0a057');
  const tiles = k.material('#425060', .65), cap = k.material('#71828b', .46);
  const stone = k.material('#aca796'), moss = k.material('#687737'), lamp = k.material('#efac54', .7, 0, '#f58122', .5);
  const pier = k.geometry(new T.CylinderGeometry(.082,.092,1,16));
  const rand = random(143);
  k.block(base, [0,.11,0], [5.6,.22,4.32], trim);
  k.block(base, [0,.235,0], [5.48,.07,4.2], gold);
  k.block(base, [0,.285,0], [5.34,.09,4.08], moss);
  k.block(base, [0,.48,0], [4.08,.34,2.91], stone);
  for (let j=-7;j<=7;j++) k.block(base,[0,.67,j*.2],[4.2,.08,.196],j%2 ? wood : k.palette.oak);
  for (let i=0;i<3;i++) k.block(base,[0,.38+i*.106,1.92-i*.17],[1.33,.14,.28],stone);
  const boulder = k.geometry(new T.DodecahedronGeometry(1,0));
  for (let i=0;i<72;i++) {
    const x = (rand()-.5)*4.85;
    if (Math.abs(x)<.84) continue;
    const size = .08 + rand()*.22;
    k.mesh(base,boulder,i%3 ? moss : stone,[x,.32, (i%2?1:-1)*(1.54+rand()*.3)], [size,size*(rand()+.4),size*.86]).rotation.y=rand()*5;
  }
  for (const s of [-1,1]) {
    for (const x of [-1.73,-.69,.69,1.73]) {
      const z = s*1.12;
      k.mesh(base,k.cylinder,stone,[x,.77,z],[.132,.12,.132]);
      k.mesh(base,pier,wood,[x,1.5,z],[1,1.34,1]);
      for (const y of [.85,2.09]) k.mesh(base,k.cylinder,gold,[x,y,z],[.097,.05,.097]);
      k.block(base,[x,2.19,z],[.2,.1,.22],trim);
      k.block(frame,[x,2.29,z],[.44,.1,.17],wood);
      k.block(frame,[x,2.4,z],[.16,.12,.54],gold);
      k.block(frame,[x,2.507,0],[.135,.125,2.72],wood);
      k.block(frame,[x,2.84,0],[.13,.51,.13],trim);
      k.block(frame,[x,2.69,s*.65],[.115,.205,.115],wood);
      for (const d of [-1,1]) k.block(frame,[x+d*.162,2.21,z],[.17,.08,.12],gold).rotation.z=d*.45;
    }
    for (const z of [-1.12,1.12]) {
      k.block(base,[s*1.22,1.13,z],[.97,.075,.085],wood);
      for(let i=0;i<6;i++) k.block(base,[s*(.83+i*.15),.91,z],[.04,.4,.04],trim);
    }
    k.block(base,[s*1.73,1.13,0],[.08,.07,2.2],wood);
    for (let i=-6;i<=6;i++) k.block(base,[s*1.73,.92,i*.158],[.04,.4,.04],trim);
    k.block(frame,[0,2.405,s*1.12],[4.02,.145,.13],trim);
    k.block(frame,[0,2.665,s*.67],[4.25,.132,.132],gold);
    k.rod(frame,[s*1.28,2.35,1.12],[s*1.28,2.06,1.12],.014,trim);
    k.mesh(frame,k.sphere,lamp,[s*1.28,2.03,1.12],[.119,.148,.119]);
    k.mesh(frame,k.cylinder,trim,[s*1.28,1.88,1.12],[.06,.04,.06]);
    // Continuous curved tile beds with lifted corners and individual barrel tiles.
    const surface = (u:number,v:number) => new T.Vector3(2.36*u,2.56 + .68*(1-v)**2 + .16*u**8*(.45+.55*v),s*v*1.8);
    const bed = k.geometry(new T.PlaneGeometry(1,1,48,16));
    for (let i=0;i<bed.attributes.position.count;i++) {
      const {x,y,z} = surface(i%49/24-1,Math.floor(i/49)/16);
      bed.attributes.position.setXYZ(i,x,y,z);
    }
    bed.computeVertexNormals();
    tiles.side=T.DoubleSide;
    k.mesh(roof,bed,tiles,[0,0,0]);
    for (let i=-18;i<=18;i++) {
      const arc = new T.CatmullRomCurve3(Array.from({length:9},(_,j)=>surface(i/18,j/8)));
      k.mesh(roof,k.geometry(new T.TubeGeometry(arc,12,.041,7,false)),cap,[0,0,0]);
      const end=surface(i/18,1);
      k.mesh(roof,k.cylinder,tiles,[end.x,end.y,end.z+s*.018],[.052,.058,.052]).rotation.x=Math.PI/2;
    }
    for (const v of s === 1 ? [0,1] : [1]) {
      const arc=new T.CatmullRomCurve3(Array.from({length:25},(_,i)=>surface(i/12-1,v)));
      k.mesh(roof,k.geometry(new T.TubeGeometry(arc,32,v ? .064 : .09,10,false)),v?trim:tiles,[0,v ? -.05 : .062,0]);
    }
    k.mesh(roof,k.sphere,gold,[s*2.36,3.41,0],[.085,.13,.085]);
  }
  k.block(frame,[0,3.105,0],[4.4,.14,.16],wood);
  for (const g of [base,frame,roof]) k.batch(g);
  return { base, frame, roof };
}

export function mountPavilion(host: HTMLElement, fail: () => void) {
  const renderer = new T.WebGLRenderer({ alpha:true, antialias:true, powerPreference:'low-power' });
  const scene = new T.Scene(), k = new Kit();
  const {base,frame,roof} = makeFrame(k);
  scene.add(base,frame,roof);
  const pine = createGardenPine(k);
  pine.position.set(-2.26,.36,.92);
  pine.scale.setScalar(.48);
  pine.rotation.y = 2.5;
  scene.add(pine);
  k.contact(scene,[0,-.01,0],9,7,.5);
  const sun = new T.DirectionalLight(0xffedd3,3.1);
  sun.position.set(-4,8,5);
  sun.castShadow=true;
  sun.shadow.mapSize.set(1024,1024);
  Object.assign(sun.shadow.camera,{ left:-5,right:5,bottom:-5,top:5,near:.5,far:21 });
  sun.shadow.normalBias=.017;
  const rim = new T.DirectionalLight(0xffd19d,1.65);
  rim.position.set(2,3,-4);
  scene.add(sun,rim,new T.HemisphereLight(0xfff8e5,0xffdfbd,1.64));
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFShadowMap;
  renderer.setPixelRatio(Math.min(2,window.devicePixelRatio));
  host.append(renderer.domElement);
  const camera = new T.OrthographicCamera(-5,5,4,-4,.1,50);
  camera.position.set(5,6.2,10);
  const controls=new OrbitControls(camera,renderer.domElement);
  controls.enablePan=false;
  controls.enableZoom=false;
  controls.minPolarAngle=.51;
  controls.maxPolarAngle=1.48;
  controls.target.set(0,1.75,0);
  controls.update();
  const draw=()=>renderer.render(scene,camera);
  let amount=0, raf=0;
  const fit=()=>{
    const w=host.clientWidth,h=host.clientHeight;
    if (!w || !h) return;
    const half = Math.max(2.93+amount*.74,3.85*h/w);
    Object.assign(camera,{left:-half*w/h,right:half*w/h,top:half,bottom:-half});
    camera.updateProjectionMatrix();
  };
  function resize() {renderer.setSize(host.clientWidth,host.clientHeight,false);fit();draw();}
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  controls.addEventListener('change',draw);
  renderer.domElement.addEventListener('webglcontextlost',fail);
  function pose(value:number) {
    frame.position.y=.72*value;
    roof.position.y=1.95*value;
    camera.position.y+=(value-amount)*.95;
    controls.target.y=1.75+value*.95;
    amount=value;
    fit();draw();
  }
  resize();
  return {
    separate(value:number,animate=false) {
      cancelAnimationFrame(raf);
      if (!animate) return pose(value);
      const initial=amount,start=performance.now();
      const tick=(now:number)=>{
        const t=Math.min(1,Math.max(0,(now-start)/760));
        pose(initial+(value-initial)*t*t*(3-2*t));
        if(t<1) raf=requestAnimationFrame(tick);
      };
      raf=requestAnimationFrame(tick);
    },
    dispose(){
      cancelAnimationFrame(raf);
      renderer.domElement.removeEventListener('webglcontextlost',fail);
      observer.disconnect();
      controls.dispose();
      scene.traverse(node=>{ if (node instanceof T.InstancedMesh) node.dispose(); });
      sun.shadow.dispose();
      k.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
