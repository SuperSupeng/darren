import * as T from 'three';
import { Kit } from './kit';

export function ProductLab(k: Kit) {
  const group = new T.Group(); group.name = 'ProductLab'; group.userData.zone = 'products';
  group.position.set(3.15, .14, -2.45); const m = k.palette;
  const fixed = new T.Group(); group.add(fixed);
  const tabletop = k.ownMaterial(m.oak.clone());
  tabletop.color.set('#7e6a52'); tabletop.roughness = .5; tabletop.bumpScale = .0015;
  // Reduce the edge weight while retaining the original 1.165 contact plane.
  k.timberTop(fixed, [0, 1.1225, 0], [3.4, .085, 1.5], tabletop);
  const cabinet = k.ownMaterial(m.green.clone());
  cabinet.color.set('#4c5c4e'); cabinet.roughness = .9; cabinet.bumpScale = .001;
  cabinet.map = m.woodVertical.map; cabinet.bumpMap = m.woodVertical.bumpMap;
  k.block(fixed, [-1.35, .55, 0], [.45, 1.1, 1.25], cabinet);
  k.block(fixed, [1.35, .55, 0], [.1, 1.1, 1.25], m.wood);
  for (let i = 0; i < 3; i++) k.block(fixed, [-1.35, .3 + i * .3, .64], [.2, .025, .025], m.brass);
  for(let i=0;i<3;i++) {
    const drawer = k.ownMaterial(cabinet.clone());
    drawer.color.set(['#536353', '#4b5c4e', '#506050'][i]); drawer.roughness = .82 + i * .035;
    k.block(fixed,[-1.35,.3+i*.3,.636],[.4,.255,.018],drawer);
    k.block(fixed,[-1.35,.3+i*.3,.664],[.17,.018,.024],m.brass);
  }
  k.mesh(fixed, k.cylinder, m.brass, [-.88, 1.195, 0], [.3, .07, .3]);
  k.rod(fixed, [-.88, 1.2, 0], [-.88, 1.7, 0], .025, m.brass);
  k.block(fixed, [.79, 1.2, 0], [1.02, .06, .75], m.stone);
  k.block(fixed, [0, .35, 0], [2.1, .06, .8], m.wood);
  const storage=k.material('#958b76',.95);storage.bumpMap=m.linen.bumpMap;storage.bumpScale=.012;
  for(const x of [-.53,.1]) {k.block(fixed,[x,.54,0],[.52,.3,.58],storage);k.block(fixed,[x,.55,.298],[.16,.055,.015],m.dark);}
  k.batch(fixed);fixed.scale.y=.74;
  k.contact(group,[0,.008,0],3.8,2,.25);
  const globe = new T.Group(); globe.position.set(-.88, 1.25, 0);globe.scale.setScalar(.5); group.add(globe);
  const atlas=k.texture((ctx,s)=>{
    ctx.fillStyle='#23454b';ctx.fillRect(0,0,s,s);
    ctx.strokeStyle='#c2ceb333';ctx.lineWidth=.6;
    for(let i=0;i<24;i++){ctx.beginPath();ctx.moveTo(i*s/24,0);ctx.lineTo(i*s/24,s);ctx.stroke();}
    for(let i=0;i<12;i++){ctx.beginPath();ctx.moveTo(0,i*s/12);ctx.lineTo(s,i*s/12);ctx.stroke();}
    const shapes=[[[.08,.2],[.19,.16],[.29,.24],[.25,.33],[.2,.36],[.19,.45],[.14,.36]],[[.25,.44],[.34,.49],[.35,.59],[.29,.77],[.26,.69],[.23,.52]],[[.46,.22],[.58,.17],[.69,.2],[.84,.21],[.93,.3],[.85,.43],[.73,.42],[.69,.52],[.62,.4],[.58,.31],[.5,.32]],[[.47,.36],[.6,.38],[.62,.49],[.55,.69],[.49,.6],[.43,.45]],[[.79,.66],[.87,.62],[.92,.7],[.87,.76],[.79,.73]]];
    ctx.fillStyle='#9baa86';for(const points of shapes){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x*s,y*s):ctx.moveTo(x*s,y*s));ctx.closePath();ctx.fill();}
  },512);
  const globeMaterial=k.material('#ffffff',.64,.08);globeMaterial.map=atlas;
  k.mesh(globe,k.sphere,globeMaterial,[0,0,0],[.57,.57,.57]);
  const equator=k.mesh(globe,k.geometry(new T.TorusGeometry(.583,.004,4,96)),m.brass,[0,0,0]);equator.rotation.x=Math.PI/2;
  for (let i = 0; i < 13; i++) {
    const phi = .5 + (i * .73) % 2.1, theta = i * 2.4;
    k.mesh(globe, k.sphere, m.glow, [Math.sin(phi) * Math.cos(theta) * .59, Math.cos(phi) * .59, Math.sin(phi) * Math.sin(theta) * .59], [.027, .027, .027]);
  }
  const meridian = k.mesh(group, k.geometry(new T.TorusGeometry(.35, .009, 10, 96)), m.brass, [-.88, 1.25, 0]); meridian.rotation.z = -.3;
  // The timber model is split into movable structural layers.
  const temple = new T.Group(); temple.name = 'TimberModel'; temple.position.set(.8, .91, 0); temple.scale.setScalar(.78); group.add(temple);
  k.block(temple,[0,.035,0],[1.12,.07,.78],m.wood);
  for (const x of [-.43, .43]) for (const z of [-.28, .28]) k.rod(temple, [x, 0, z], [x, .56, z], .036);
  k.block(temple, [0, .45, 0], [.99, .07, .68], m.wood);
  for(const x of [-.43,.43])for(const z of [-.28,.28]) {k.block(temple,[x,.54,z],[.2,.045,.16],m.oak);k.block(temple,[x,.59,z],[.12,.045,.23],m.oak);}
  for(let x=-.45;x<=.5;x+=.15)k.block(temple,[x,.15,-.29],[.018,.23,.023],m.wood);
  const roof = new T.Group(); roof.name = 'ModelRoof'; temple.add(roof);
  const roofTile = k.material('#48504b', .82);
  // Thin clay sections make the overlaps and open eaves legible at model scale.
  // The same two low-poly sections are reused for every course and ridge cap.
  const tileSection = (cover: boolean) => {
    const upper: T.Vector2[] = [], lower: T.Vector2[] = [];
    for (let i = 0; i <= 4; i++) {
      if (cover) {
        const angle = Math.PI * i / 4;
        upper.push(new T.Vector2(-Math.cos(angle) * .022, Math.sin(angle) * .02));
        lower.push(new T.Vector2(-Math.cos(angle) * .0175, Math.sin(angle) * .0155));
      } else {
        const t = i / 2 - 1, y = t * t * .012;
        upper.push(new T.Vector2(t * .072, y));
        lower.push(new T.Vector2(t * .072, y - .0045));
      }
    }
    const profile = new T.Shape([...upper, ...lower.reverse()]);
    profile.closePath();
    return k.geometry(new T.ExtrudeGeometry(profile, { depth: .1507, steps: 1, bevelEnabled: false }));
  };
  const panTile = tileSection(false), coverTile = tileSection(true);
  const eaveEnd = k.geometry(new T.CylinderGeometry(.02, .02, .004, 8));
  for (const side of [-1, 1]) {
    const slope = new T.Group(); slope.position.set(0, .66, side * .23); slope.rotation.x = side * .48; roof.add(slope);
    k.block(slope, [0, .006, 0], [1.35, .032, .61], m.dark);
    for (let course = 0; course < 4; course++) {
      const along = -.275 + course * .1385, lift = .04 - course * .0038;
      for (let lane = 0; lane < 9; lane++) {
        const tile = k.mesh(slope, panTile, roofTile, [-.576 + lane * .144, lift, side * along]);
        if (side < 0) tile.rotation.y = Math.PI;
      }
      for (let lane = 0; lane < 10; lane++) {
        const x = -.648 + lane * .144;
        const tile = k.mesh(slope, coverTile, roofTile, [x, lift + .01, side * along]);
        if (side < 0) tile.rotation.y = Math.PI;
        if (course === 3) {
          // A modest round tile end interrupts the former thick, straight fascia.
          const end = k.mesh(slope, eaveEnd, roofTile, [x, lift + .01, side * (along + .1487)]);
          end.rotation.x = Math.PI / 2;
        }
      }
    }
  }
  k.block(roof, [0, .82, 0], [1.4, .06, .06], m.wood);
  for (let i = 0; i < 6; i++) {
    const cap = k.mesh(roof, coverTile, roofTile, [-.69 + i * .23, .842, 0], [1.6, 1.3, .236 / .1507]);
    cap.rotation.y = Math.PI / 2;
  }
  for(const x of [-.65,.65])k.block(roof,[x,.86,0],[.07,.11,.08],m.dark);
  k.batch(roof);
  let exploded = false, angle = 0;
  return { group,
    setExploded(value: boolean) { exploded = value; },
    rotateModel(delta: number) { if (Number.isFinite(delta)) angle += delta; },
    resetModel() { exploded = false; angle = 0; },
    get exploded() { return exploded; },
    get modelAngle() { return angle; },
    update(time: number, _active: boolean, dt: number, immediate = false) {
      globe.rotation.y = time * .12;
      const height = exploded ? .45 : 0;
      const changing = Math.abs(roof.position.y - height) > .0001 || Math.abs(temple.rotation.y - angle) > .0001;
      roof.position.y = immediate ? height : T.MathUtils.damp(roof.position.y, height, 7, dt);
      temple.rotation.y = immediate ? angle : T.MathUtils.damp(temple.rotation.y, angle, 9, dt);
      if (Math.abs(roof.position.y - height) < .0001) roof.position.y = height;
      if (Math.abs(temple.rotation.y - angle) < .0001) temple.rotation.y = angle;
      group.userData.modelExploded = exploded; group.userData.modelAngle = temple.rotation.y;
      return changing;
    },
  };
}
