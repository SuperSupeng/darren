import * as T from 'three';
import { Kit, chair } from './kit';
import { inkLandscape } from './InkPainting';
import { InteractiveJournal } from './InteractiveJournal';

export function Library(k: Kit) {
  const group = new T.Group(); group.name = 'Library'; group.userData.zone = 'library';
  const m = k.palette;
  k.timberTop(group, [-4.65, 1.2, -2.5], [2.4, .13, 1.25], m.oak);
  for (const x of [-5.65, -3.65]) for (const z of [-2.95, -2.05]) k.rod(group, [x, .14, z], [x, 1.2, z], .05);
  chair(k, group, [-4.6, .14, -1.25], Math.PI);
  // The pen rests beside the book, clear of the moving sheet.
  k.rod(group,[-4.15,1.278,-2.65],[-4.08,1.278,-2.29],.012,m.brass);
  const bowl = k.geometry(new T.LatheGeometry([[.05, 0], [.06, .015], [.095, .045], [.13, .105], [.13, .115], [.119, .11], [.086, .045], [.045, .025]].map(([r, y]) => new T.Vector2(r, y)), 32));
  k.mesh(group, bowl, m.ceramic, [-3.83, 1.27, -2.55]);
  // A slender paper lantern echoes the architecture's warm silk shades.
  k.mesh(group, k.cylinder, m.wood, [-5.45, 1.285, -2.7], [.18, .035, .18]);
  k.rod(group, [-5.45, 1.3, -2.7], [-5.45, 1.88, -2.7], .018, m.wood);
  const silk = k.material('#e8dec3', .9, 0, '#e9d2a1', .16); silk.map = m.linen.map;
  k.mesh(group, k.geometry(new T.CylinderGeometry(.19, .2, .46, 32)), silk, [-5.45, 1.9, -2.7]);
  for (const y of [1.665, 2.135]) k.mesh(group, k.cylinder, m.wood, [-5.45, y, -2.7], [.205, .018, .205]);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; k.rod(group, [-5.45 + Math.cos(a) * .202, 1.67, -2.7 + Math.sin(a) * .202], [-5.45 + Math.cos(a) * .192, 2.13, -2.7 + Math.sin(a) * .192], .005, m.wood); }
  // Inkstone, hanging brushes and stitched folios form a usable writing vignette.
  const inkstone = k.material('#303831', .56);
  k.block(group, [-3.98, 1.31, -2.13], [.35, .065, .23], inkstone);
  k.mesh(group, k.geometry(new T.SphereGeometry(1, 16, 8)), m.dark, [-3.98, 1.345, -2.13], [.13, .008, .075]);
  for (const x of [-4.36, -3.96]) k.rod(group, [x, 1.27, -2.92], [x, 1.77, -2.92], .012, m.wood);
  k.rod(group, [-4.42, 1.77, -2.92], [-3.9, 1.77, -2.92], .014, m.wood);
  for (let i = 0; i < 3; i++) {
    const x = -4.3 + i * .13;
    k.rod(group, [x, 1.76, -2.92], [x, 1.47, -2.92], .009, m.oak);
    const tip = k.mesh(group, k.geometry(new T.ConeGeometry(.013, .075, 8)), m.dark, [x, 1.43, -2.92]); tip.rotation.z = Math.PI;
  }
  for (let i = 0; i < 2; i++) {
    k.block(group, [-5.35, 1.3 + i * .065, -2.09], [.5, .045, .32], m.paper);
    for (const offset of [-.027, .027]) k.block(group, [-5.35, 1.3 + i * .065 + offset, -2.09], [.53, .008, .35], m.green);
    for (let j = 0; j < 4; j++) k.rod(group, [-5.57, 1.27 + i * .065, -2.2 + j * .075], [-5.57, 1.335 + i * .065, -2.2 + j * .075], .004, m.linen);
  }
  // A low open bookcase keeps the writing desk visible from the main camera.
  k.block(group, [-6.05, 1.05, .25], [.065, 1.85, 2.55], m.wood);
  for (const z of [-1.04, 1.54]) k.block(group, [-5.7, 1.05, z], [.75, 1.85, .065], m.wood);
  for (const y of [.2, .95, 1.83]) k.block(group, [-5.7, y, .25], [.8, .07, 2.65], m.oak);
  const colors = [m.paper, m.green, m.clay, m.teal, m.linen];
  const shelves = [
    [[-.87,.53,.13,1],[-.64,.39,.21,4],[-.39,.61,.12,0],[-.06,.47,.16,3],[.19,.56,.18,1],[.43,.33,.11,0],[.69,.51,.16,2]],
    [[-.87,.36,.1,0],[-.72,.52,.13,1],[-.48,.43,.2,1],[-.23,.6,.14,4],[.04,.41,.17,0],[.31,.49,.11,3],[.9,.6,.15,2],[1.15,.48,.13,4],[1.34,.4,.12,1]],
  ];
  shelves.forEach((books,row) => books.forEach(([z,h,t,color],i) => {
    const book = new T.Group(); group.add(book);
    const lean = row === 1 && i === 7 ? .17 : 0;
    book.position.set(-5.7+(i===4?.07:i===2?-.035:0),.24+row*.76+Math.abs(Math.sin(lean))*t/2,z);book.rotation.x=lean;
    k.block(book,[0,h/2,0],[.45,h,t],colors[color]);
    k.block(book,[.232,h/2,0],[.018,h-.025,t-.015],colors[color]);
    if (i%3===0) for(const y of [.2,.8]) k.block(book,[.245,h*y,0],[.005,.008,t-.04],m.brass);
    if (i%3===1) k.block(book,[.245,h*.58,0],[.006,h*.25,t*.5],m.paper);
    k.block(book,[0,h+.001,0],[.4,.006,t-.03],m.paper);
  }));
  // Three volumes lie beside the lower row; one ribbon marks a page in use.
  for (let i=0;i<3;i++) {
    const book=new T.Group();group.add(book);book.position.set(-5.7+(i===2?.035:0),.273+i*.082,1.12);book.rotation.y=[-.035,.08,-.04][i];
    k.block(book,[0,0,0],[.41,.055,.43],m.paper);
    for(const y of [-.032,.032])k.block(book,[0,y,0],[.47,.009,.49],colors[[1,4,0][i]]);
    if(i===2)k.block(book,[.2,.038,-.045],[.16,.003,.035],m.clay);
  }
  const grille=k.texture((ctx,s)=>{ctx.fillStyle='#353a34';ctx.fillRect(0,0,s,s);for(let y=0;y<s;y+=8)for(let x=0;x<s;x+=8){ctx.fillStyle='#141d17';ctx.beginPath();ctx.ellipse(x+(y%16?4:0),y,2.5,2.5,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#697069';ctx.fillRect(x,y+3,3,1);}});
  const micMaterial=k.material('#ffffff',.58,.3);micMaterial.map=grille;micMaterial.bumpMap=grille;micMaterial.bumpScale=.001;
  // Two microphones and opposing chairs make the podcast corner legible.
  k.mesh(group, k.cylinder, m.oak, [-3.8, .85, 1.05], [.65, .1, .65]);
  k.mesh(group, k.cylinder, m.wood, [-3.8, .47, 1.05], [.12, .74, .12]);
  for (const side of [-1, 1]) {
    k.rod(group, [-3.8, .9, 1.05 + side * .3], [-3.8, 1.3, 1.05 + side * .3], .018, m.brass);
    k.mesh(group,k.geometry(new T.LatheGeometry([[.04,-.115],[.065,-.09],[.07,.06],[.055,.1],[0,.115]].map(([x,y])=>new T.Vector2(x,y)),32)),micMaterial,[-3.8,1.35,1.05+side*.3]);
    k.mesh(group,k.cylinder,m.dark,[-3.8,.92,1.05+side*.3],[.12,.025,.12]);
    chair(k, group, [-3.8, .14, 1.05 + side * 1.05], side < 0 ? 0 : Math.PI);
  }
  // A low ceramic vase and a casually stacked pair of journals.
  k.mesh(group,k.geometry(new T.LatheGeometry([[.08,0],[.15,.06],[.16,.24],[.065,.33],[.06,.41]].map(([x,y])=>new T.Vector2(x,y)),24)),m.clay,[-5.7,1.87,1.1]);
  for(let i=0;i<3;i++){const journal=k.block(group,[-5.7,1.9+i*.065,-.5],[.55,.05,.42],colors[i+1]);journal.rotation.y=i*.08-.08;k.block(group,[-5.414,1.9+i*.065,-.5],[.01,.027,.36],m.paper);}
  k.batch(group);k.contact(group,[-4.65,.19,-2.5],3.35,2.3,.35);group.scale.y=.72;
  // Add after the room batch: the sheet must remain independently deformable.
  const journal = InteractiveJournal(k); journal.group.position.set(-4.6, 1.294, -2.4); group.add(journal.group);
  return { group, turnPage: journal.turnPage, resetBook: journal.resetBook, update: journal.update,
    get bookPage() { return journal.bookPage; }, get bookTurning() { return journal.bookTurning; } };
}

export function CommunityWall(k: Kit) {
  const group = new T.Group(); group.name = 'CommunityWall'; group.userData.zone = 'community';
  const m = k.palette;
  const silk = k.material('#acae94', .97); silk.map = m.linen.map; silk.bumpMap = m.linen.bumpMap; silk.bumpScale = .002;
  const painting = k.material('#ffffff', .98); painting.map = inkLandscape(k);
  // A mounted hanging scroll, with a woven border and independent wooden rollers.
  k.block(group, [.25, 2.25, -4.66], [1.36, 2.06, .025], silk);
  k.mesh(group, k.geometry(new T.PlaneGeometry(1.09, 1.63)), painting, [.25, 2.23, -4.638]);
  for (const y of [1.21, 3.29]) {
    k.rod(group, [-.47, y, -4.635], [.97, y, -4.635], y < 2 ? .026 : .019, m.wood);
    for (const x of [-.48, .98]) k.mesh(group, k.geometry(new T.SphereGeometry(.034, 10, 6)), m.dark, [x, y, -4.635], [1, .8, .8]);
  }
  // The narrow console sits in the existing collision area below the scroll.
  const table = new T.Group();
  group.add(table);
  table.position.set(.25, .14, -4.3);
  k.timberTop(table, [0, .76, 0], [2.45, .08, .55], m.wood);
  for (const s of [-1, 1]) {
    for (const z of [-.19, .19]) k.block(table, [s * 1.08, .36, z], [.085, .72, .085], m.wood);
    k.block(table, [s * 1.08, .23, 0], [.06, .06, .42], m.oak);
    k.block(table, [0, .68, s * .19], [2.17, .11, .055], m.oak);
    k.block(table, [s * 1.2, .83, 0], [.05, .085, .54], m.wood);
  }
  for (let i = 0; i < 3; i++) {
    const folio = k.block(table, [.62, .832 + .064 * i, .02], [.52, .06, .34], [m.green, m.paper, m.clay][i]);
    folio.rotation.y = .08 * (i - 1);
  }
  const vase = [[.085,0],[.14,.06],[.16,.21],[.14,.27],[.06,.36],[.057,.46],[.076,.48],[.045,.49],[.042,.42]];
  k.mesh(table, k.geometry(new T.LatheGeometry(vase.map(([r,y]) => new T.Vector2(r,y)), 24)), m.ceramic, [-.85,.8,0]);
  for (const side of [-1, 1]) {
    const top = -.85 + side * .24;
    k.rod(table, [-.85,1.22,0], [top,1.67 + side * .09,.05], .01);
    for (let i = 0; i < 5; i++) {
      const x = top - side * i * .038, y = 1.67 + side * .09 - i * .071;
      const leaf = k.mesh(table, k.leaf, i % 2 ? m.leaf : m.lightLeaf, [x + (i % 2 ? .07 : -.07),y,.05], [.105,.024,.042]);
      leaf.rotation.z = i % 2 ? .6 : -.6;
    }
  }
  k.contact(table, [0, .003, 0], 3, 1.05, .32);
  k.batch(group); return { group };
}
