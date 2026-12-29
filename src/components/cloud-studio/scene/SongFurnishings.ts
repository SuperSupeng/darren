import * as T from 'three';
import { Kit } from './kit';
import type { Point } from '../config';

/** A contemporary scholar's console, with individually editable objects. */
export function SongFurnishings(k: Kit) {
  const group = new T.Group(); group.name = 'ScholarsConsole'; group.userData.zone = 'community';
  const m = k.palette;
  const celadon = k.ownMaterial(new T.MeshPhysicalMaterial({ color: '#94b9aa', roughness: .23, clearcoat: .38, clearcoatRoughness: .24 }));
  const bronze = k.material('#635d43', .72, .3), ink = k.material('#28322e', .72), blossom = k.material('#e5ded0', .92);
  const smallSphere = k.geometry(new T.SphereGeometry(1, 10, 6));
  const lathe = (profile: number[][]) => k.geometry(new T.LatheGeometry(profile.map(([r, y]) => new T.Vector2(r, y)), 32));
  // The narrow console sits against the back wall, clear of the cross-room aisle.
  k.block(group, [.25, .91, -4.3], [2.45, .085, .55], m.wood);
  for (const x of [-.86, 1.36]) {
    k.block(group, [x, .96, -4.3], [.07, .05, .57], m.wood);
    for (const z of [-4.49, -4.11]) k.block(group, [x, .51, z], [.065, .76, .065], m.wood);
    k.block(group, [x, .27, -4.3], [.045, .045, .43], m.wood);
  }
  for (const z of [-4.49, -4.11]) k.block(group, [.25, .81, z], [2.2, .095, .04], m.wood);
  k.block(group, [.25, .32, -4.3], [2.1, .035, .37], m.wood);
  k.rod(group,[-.86,.62,-4.11],[-.55,.8,-4.11],.018,m.wood);
  k.rod(group,[1.36,.62,-4.11],[1.05,.8,-4.11],.018,m.wood);
  // Tripod incense burner: broad bowl, small domed pierced lid and quiet patina.
  const incense = new T.Group(); incense.name = 'IncenseBurner'; incense.position.set(-.58, .953, -4.26); group.add(incense);
  k.mesh(incense, lathe([[.055, .035], [.11, .055], [.135, .11], [.13, .17], [.12, .18], [.108, .17], [.11, .11], [.055, .06]]), bronze, [0, 0, 0]);
  for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3; k.rod(incense, [Math.cos(a) * .075, 0, Math.sin(a) * .075], [Math.cos(a) * .06, .07, Math.sin(a) * .06], .012, bronze); }
  k.mesh(incense, smallSphere, bronze, [0, .175, 0], [.119, .035, .119]);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; k.mesh(incense, smallSphere, ink, [Math.cos(a) * .072, .203, Math.sin(a) * .072], [.008, .002, .008]); }
  k.mesh(incense, smallSphere, bronze, [0, .218, 0], [.025, .02, .025]);
  // A thin guqin with a shaped waist, seven strings and thirteen ivory markers.
  const qin = new T.Group(); qin.name = 'Guqin'; qin.position.set(.52, .37, -4.28); qin.rotation.y = -.055; group.add(qin);
  const outline = new T.Shape(); outline.moveTo(-.64, -.1); outline.bezierCurveTo(-.58, -.16, -.25, -.15, -.18, -.105);
  outline.bezierCurveTo(-.08, -.07, .1, -.13, .28, -.13); outline.lineTo(.6, -.095); outline.quadraticCurveTo(.65, 0, .6, .095);
  outline.lineTo(.28, .13); outline.bezierCurveTo(.1, .13, -.08, .07, -.18, .105); outline.bezierCurveTo(-.25, .15, -.58, .16, -.64, .1); outline.closePath();
  const body = k.geometry(new T.ExtrudeGeometry(outline, { depth: .04, bevelEnabled: true, bevelThickness: .008, bevelSize: .01, bevelSegments: 2, curveSegments: 12 })); body.rotateX(-Math.PI / 2);
  k.mesh(qin, body, m.dark, [0, 0, 0]);
  for (const x of [-.48, .48]) k.block(qin, [x, -.014, 0], [.04, .035, .17], m.wood);
  for (const x of [-.58, .54]) k.block(qin, [x, .052, 0], [.018, .018, .18], bronze);
  for (let i = 0; i < 7; i++) k.rod(qin, [-.58, .063, -.063 + i * .021], [.55, .063, -.063 + i * .021], .0015, m.linen);
  for (let i = 0; i < 13; i++) k.mesh(qin, smallSphere, m.paper, [-.5 + i * .081, .051, -.108], [.005, .002, .005]);
  // A celadon long-neck bottle and a single asymmetric flowering plum branch.
  const vase = new T.Group(); vase.name = 'CeladonPlum'; vase.position.set(1.2, .953, -4.32); vase.rotation.y = -Math.PI / 2; group.add(vase);
  k.mesh(vase, lathe([[.07, 0], [.09, .015], [.135, .1], [.14, .19], [.1, .28], [.04, .36], [.037, .47], [.052, .48], [.052, .495], [.028, .495], [.027, .36]]), celadon, [0, 0, 0]);
  const branches: [Point, Point][] = [
    [[0, .41, 0], [.06, .73, .02]], [[.06, .73, .02], [.27, .97, 0]], [[.27, .97, 0], [.42, 1.14, .025]],
    [[.06, .73, .02], [-.16, .92, .05]], [[-.16, .92, .05], [-.25, 1.04, .02]],
    [[.27, .97, 0], [.4, 1.02, -.06]], [[.05, .69, .02], [.21, .8, .12]],
  ];
  branches.forEach(([a, b], i) => k.rod(vase, a, b, .009 - i * .0007, m.wood));
  for (const [x, y, z] of [[.42, 1.14, .025], [.32, 1.02, .005], [-.22, 1.0, .025], [-.11, .89, .05], [.4, 1.02, -.06], [.21, .8, .12], [.13, .81, .015]]) {
    for (let j = 0; j < 5; j++) { const a = j / 5 * Math.PI * 2; k.mesh(vase, smallSphere, blossom, [x + Math.cos(a) * .02, y + Math.sin(a) * .02, z], [.018, .015, .009]); }
    k.mesh(vase, smallSphere, bronze, [x, y, z + .009], [.006, .006, .004]);
  }
  // Thread-bound project volumes share the lower shelf with the guqin.
  for (let i = 0; i < 3; i++) {
    const book = new T.Group(); book.name = 'ThreadBoundVolume'; book.position.set(-.62, .374 + i * .067, -4.25); book.rotation.y = i * .035; group.add(book);
    k.block(book, [0, 0, 0], [.57, .045, .32], m.paper);
    for (const y of [-.027, .027]) k.block(book, [0, y, 0], [.6, .009, .35], i === 1 ? m.linen : m.green);
    for (let stitch = 0; stitch < 5; stitch++) k.rod(book, [-.265, -.03, -.12 + stitch * .06], [-.265, .034, -.12 + stitch * .06], .003, m.linen);
    const label=k.material('#ffffff',.98);label.map=k.texture((ctx,size)=>{
      ctx.fillStyle='#e7dfca';ctx.fillRect(0,0,size,size);ctx.fillStyle='#4d584d';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.translate(size/2,size/2);ctx.scale(1,6);ctx.font='48px serif';ctx.fillText(['Datawhale','AGI Villa','AI + X'][i],0,0);
    },512);
    k.mesh(book,k.geometry(new T.PlaneGeometry(.46,.047)),label,[0,0,.176]);
  }
  // A real project notebook gives this corner its owner's identity, rather than a generic display.
  const stand = new T.Group(); stand.name = 'NotebookRest'; stand.position.set(-.03,.953,-4.26); stand.rotation.y = -.12; group.add(stand);
  for (const x of [-.37,.37]) {
    k.rod(stand,[x,.005,.19],[x,.224,-.19],.014,m.wood);
    k.rod(stand,[x,.005,-.19],[x,.224,-.19],.014,m.wood);
    k.rod(stand,[x,.005,-.19],[x,.005,.19],.014,m.wood);
  }
  k.block(stand,[0,.017,.202],[.92,.025,.045],m.wood);
  const album=new T.Group();album.name='CommunityNotebook';album.position.set(0,.127,0);album.rotation.x=-1.02;stand.add(album);
  k.block(album,[0,0,-.02],[.84,.45,.035],m.green);
  const pages=k.material('#ffffff',.97);pages.map=k.texture((ctx,size)=>{
    ctx.fillStyle='#ebe3cc';ctx.fillRect(0,0,size,size);ctx.scale(1,2);
    ctx.fillStyle='#d6cbb0';ctx.fillRect(253,0,5,256);ctx.strokeStyle='#b9b79f';ctx.lineWidth=1;
    for(let y=93;y<234;y+=23){ctx.beginPath();ctx.moveTo(26,y);ctx.lineTo(232,y);ctx.moveTo(280,y);ctx.lineTo(483,y);ctx.stroke();}
    ctx.fillStyle='#45584b';ctx.font='34px serif';ctx.fillText('共创手记',24,57);
    ctx.font='20px serif';ctx.fillText('DARREN SU',28,81);
    ctx.font='27px serif';ctx.fillText('Datawhale',28,122);ctx.fillText('AGI Villa',28,168);ctx.fillText('AI + X',28,214);
    ctx.font='24px serif';ctx.fillText('人与 AI',287,57);ctx.fillStyle='#9b6952';ctx.fillRect(286,73,74,3);
    ctx.strokeStyle='#697262';ctx.lineWidth=1.6;
    for(let row=0;row<3;row++){const y=110+row*23;ctx.beginPath();ctx.moveTo(287,y);for(let x=290;x<460-row%2*40;x+=5)ctx.lineTo(x,y+Math.sin(x*.39+row)*1.4);ctx.stroke();}
    ctx.fillStyle='#d4c49c';ctx.save();ctx.translate(400,208);ctx.rotate(-.07);ctx.fillRect(-53,-22,106,43);ctx.fillStyle='#59624e';ctx.font='22px serif';ctx.fillText('AI + X',-33,7);ctx.restore();
    ctx.strokeStyle='#9b6952';ctx.beginPath();ctx.moveTo(28,129);ctx.lineTo(162,128);ctx.moveTo(28,174);ctx.lineTo(137,176);ctx.stroke();
  },512);
  k.mesh(album,k.geometry(new T.PlaneGeometry(.8,.41)),pages,[0,0,.003]);
  k.batch(group);
  return { group };
}
