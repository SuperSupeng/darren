import * as T from 'three';
import { Kit } from './kit';
import { JOURNAL_SPREADS as SPREADS } from '../journal';

/** A real two-sided sheet turns across a stitched journal, with six generated page faces. */
export function InteractiveJournal(k: Kit) {
  const group = new T.Group(); group.name = 'InteractiveJournal';
  const body = new T.Group(); group.add(body);
  const cover = k.material('#4e6052', .95); cover.bumpMap = k.palette.linen.bumpMap; cover.bumpScale = .001;
  k.block(body, [0, -.019, 0], [.82, .018, .605], cover);
  for (const side of [-1, 1]) {
    k.block(body, [side * .2, -.002, 0], [.386, .026, .58], k.palette.paper);
    for (let i = 0; i < 3; i++) k.block(body, [side * .394, -.01 + i * .007, 0], [.003, .0012, .554], k.palette.linen);
  }
  k.block(body, [0, .005, 0], [.012, .016, .58], cover);
  k.block(body, [.023, .014, .245], [.012, .002, .145], k.palette.clay);
  k.batch(body);

  const faces = SPREADS.map((spread, page) => [0, 1].map(side => {
    const material = k.material('#ffffff', .96);
    material.map = k.texture((ctx, size) => {
      ctx.fillStyle = '#eee6d2'; ctx.fillRect(0, 0, size, size);
      const shade = ctx.createLinearGradient(0, 0, size, 0);
      shade.addColorStop(0, side ? '#afa58e44' : '#ffffff00');
      shade.addColorStop(.22, '#ffffff00'); shade.addColorStop(.82, '#ffffff00');
      shade.addColorStop(1, side ? '#ffffff00' : '#afa58e44');
      ctx.fillStyle = shade; ctx.fillRect(0, 0, size, size);
      const font = '"Songti SC", "Noto Serif SC", serif';
      ctx.textAlign = 'left'; ctx.fillStyle = '#506451'; ctx.font = `20px ${font}`;
      ctx.fillText(side ? '随手记' : '云间手记', 48, 57);
      ctx.fillStyle = '#303d34'; ctx.font = `52px ${font}`;
      if (side) spread.note.forEach((line, i) => ctx.fillText(line, 48, 137 + i * 62));
      else ctx.fillText(spread.title.zh, 48, 137);
      ctx.strokeStyle = '#9c9d854d'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(48, side ? 228 : 171); ctx.lineTo(462, side ? 228 : 171); ctx.stroke();
      ctx.font = `24px ${font}`; ctx.fillStyle = '#667262';
      if (!side) {
        ctx.fillText(spread.subtitle, 48, 212);
        ctx.fillStyle = '#465145'; ctx.font = `28px ${font}`;
        spread.lines.zh.forEach((line, i) => ctx.fillText(line, 48, 284 + i * 48));
      } else {
        spread.items.forEach((item, i) => {
          const x = 96 + i * 155;
          ctx.strokeStyle = '#71836b'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(x, 310, 29, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = '#506451'; ctx.font = `22px ${font}`; ctx.textAlign = 'center'; ctx.fillText(item, x, 318);
          if (i < 2) { ctx.beginPath(); ctx.moveTo(x + 36, 310); ctx.lineTo(x + 111, 310); ctx.stroke(); }
        });
        ctx.textAlign = 'left'; ctx.font = `23px ${font}`; ctx.fillText('慢慢翻，随意看。', 48, 404);
      }
      ctx.fillStyle = '#a16049'; ctx.fillRect(48, 450, 7, 21);
      ctx.fillStyle = '#7b806c'; ctx.font = '18px serif'; ctx.textAlign = 'right';
      ctx.fillText(String(page * 2 + side + 1).padStart(2, '0'), 461, 469);
    }, 512);
    return material;
  }));

  function paperGeometry(side: number) {
    const vertices: number[] = [], uv: number[] = [], indices: number[] = [];
    const columns = 22, rows = 10;
    for (let row = 0; row <= rows; row++) for (let col = 0; col <= columns; col++) {
      const u = col / columns, v = row / rows;
      vertices.push((.008 + u * .38) * side, .018 + Math.sin(u * Math.PI) * .007, (v - .5) * .555);
      uv.push(side < 0 ? 1 - u : u, 1 - v);
      if (row < rows && col < columns) {
        const a = row * (columns + 1) + col, b = a + 1, c = a + columns + 1, d = c + 1;
        indices.push(...(side > 0 ? [a, c, b, b, c, d] : [a, b, c, b, d, c]));
      }
    }
    const geometry = k.geometry(new T.BufferGeometry());
    geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
    geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geometry.setIndex(indices); geometry.computeVertexNormals();
    return geometry;
  }
  const left = k.mesh(group, paperGeometry(-1), faces[0][0], [0, 0, 0]); left.name = 'JournalLeftPage';
  const right = k.mesh(group, paperGeometry(1), faces[0][1], [0, 0, 0]); right.name = 'JournalRightPage';
  const turn = new T.Group(); turn.name = 'JournalTurningPage'; turn.visible = false; group.add(turn);
  const sheet = paperGeometry(1), backGeometry = k.geometry(sheet.clone());
  const backUv = backGeometry.getAttribute('uv');
  for (let i = 0; i < backUv.count; i++) backUv.setX(i, 1 - backUv.getX(i));
  backGeometry.setAttribute('position', sheet.getAttribute('position')); backGeometry.setAttribute('normal', sheet.getAttribute('normal'));
  const backs = faces.map(pair => { const mat = k.ownMaterial(pair[0].clone()); mat.side = T.BackSide; return mat; });
  const front = k.mesh(turn, sheet, faces[0][1], [0, .004, 0]);
  const back = k.mesh(turn, backGeometry, backs[1], [0, .004, 0]);
  front.frustumCulled = back.frustumCulled = false;
  let page = 0, destination = 0, direction = 1, progress = 0, turning = false;
  const duration = .82;
  function pose(t: number) {
    const eased = t * t * (3 - 2 * t), angle = (direction > 0 ? eased : 1 - eased) * Math.PI;
    const position = sheet.getAttribute('position'), uv = sheet.getAttribute('uv');
    for (let i = 0; i < position.count; i++) {
      const u = uv.getX(i), leafAngle = angle + Math.sin(t * Math.PI) * .2 * (u - .5), length = .008 + .38 * u;
      position.setXYZ(i, Math.cos(leafAngle) * length, .018 + Math.max(0, Math.sin(leafAngle)) * length + Math.sin(u * Math.PI) * .007, (1 - uv.getY(i) - .5) * .555);
    }
    position.needsUpdate = true; sheet.computeVertexNormals(); sheet.computeBoundingBox(); sheet.computeBoundingSphere();
    backGeometry.boundingBox = sheet.boundingBox; backGeometry.boundingSphere = sheet.boundingSphere;
    group.userData.turnProgress = t;
  }
  function finish() {
    page = destination; turning = false; turn.visible = false;
    left.material = faces[page][0]; right.material = faces[page][1];
    group.userData.page = page; group.userData.turnProgress = 1;
  }
  group.userData.page = 0;
  return {
    group,
    get bookPage() { return page; },
    get bookTurning() { return turning; },
    turnPage(value: number) {
      if (turning || !Number.isFinite(value) || value === 0) return;
      direction = Math.sign(value); destination = (page + direction + SPREADS.length) % SPREADS.length;
      front.material = faces[direction > 0 ? page : destination][1]; back.material = backs[direction > 0 ? destination : page];
      left.material = faces[direction > 0 ? page : destination][0]; right.material = faces[direction > 0 ? destination : page][1];
      progress = 0; turning = true; turn.visible = true; pose(0);
    },
    resetBook() { destination = 0; direction = 1; progress = 0; pose(0); finish(); },
    update(dt: number, immediate = false) {
      if (!turning) return false;
      progress = immediate ? 1 : Math.min(1, progress + Math.max(0, Math.min(dt, .1)) / duration);
      pose(progress); if (progress >= 1) finish(); return true;
    },
  };
}
