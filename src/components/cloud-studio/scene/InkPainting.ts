import { Kit, random } from './kit';

type InkPoint = [number, number];
const brushFont = '"Xingkai TC", "Xingkai SC", "Kaiti TC", "Kaiti SC", "KaiTi", "Noto Serif SC", serif';

/** An original, deterministic ink landscape, painted entirely on Canvas. */
export function inkLandscape(k: Kit, seed = 932) {
  return k.texture((ctx, size) => {
    const rand = random(seed), unit = size / 1024;
    ctx.scale(unit, unit);
    const paper = '#e8e1cf';
    ctx.fillStyle = paper; ctx.fillRect(0, 0, 1024, 1024);
    // Long, very faint fibres and broad paper variation survive without a noise overlay.
    const paperWash = ctx.createLinearGradient(0, 0, 1024, 800);
    paperWash.addColorStop(0, '#fff9e90a'); paperWash.addColorStop(.6, '#988c7007'); paperWash.addColorStop(1, '#fff9e915');
    ctx.fillStyle = paperWash; ctx.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 6800; i++) {
      ctx.strokeStyle = i % 3 ? '#706c5510' : '#fffcee22'; ctx.lineWidth = .35;
      const x = rand() * 1024, y = rand() * 1024;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + rand() * 2, y + 1 + rand() * 5); ctx.stroke();
    }
    // Rock shoulders and ledges break the silhouette; no repeated triangular peaks.
    const mountain = (knots: InkPoint[], floor: number, alpha: number, detail: number) => {
      const ridge: InkPoint[] = [];
      for (let i = 1; i < knots.length; i++) {
        const a = knots[i - 1], b = knots[i], steps = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 7));
        for (let j = 0; j < steps; j++) {
          const t = j / steps, rough = Math.sin(t * Math.PI) * (rand() - .5) * detail * 6;
          ridge.push([a[0] + (b[0] - a[0]) * t + rough * .3, a[1] + (b[1] - a[1]) * t + rough]);
        }
      }
      ridge.push(knots[knots.length - 1]);
      const crest = Math.min(...knots.map(p => p[1]));
      ctx.save(); ctx.globalAlpha = alpha;
      ctx.beginPath(); ridge.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
      ctx.lineTo(ridge[ridge.length - 1][0], floor); ctx.lineTo(ridge[0][0], floor); ctx.closePath();
      const wash = ctx.createLinearGradient(0, crest, 0, floor);
      wash.addColorStop(0, '#555f57'); wash.addColorStop(.35, '#737e70'); wash.addColorStop(.72, '#899383aa'); wash.addColorStop(1, '#a3aa9600');
      ctx.fillStyle = wash; ctx.fill(); ctx.clip();
      // Overlapping wet washes leave pale rock faces between the darker folds.
      for (let i = 0; i < 42; i++) {
        const x = knots[0][0] + rand() * (knots[knots.length - 1][0] - knots[0][0]), y = crest + rand() * (floor - crest);
        const radius = 28 + rand() * 80, wet = ctx.createRadialGradient(x, y, 0, x, y, radius);
        wet.addColorStop(0, i % 3 ? '#35453b20' : '#eee7d32b'); wet.addColorStop(1, '#78877900');
        ctx.fillStyle = wet; ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
      }
      // Dry, tapered hemp-fibre strokes follow the cliff instead of filling it uniformly.
      for (let i = 0; i < 620 * detail; i++) {
        const x = knots[0][0] + rand() * (knots[knots.length - 1][0] - knots[0][0]), y = crest + rand() * (floor - crest);
        const length = 15 + rand() * 86, fade = Math.max(0, (floor - y) / (floor - crest));
        ctx.strokeStyle = `rgba(40,52,44,${(.045 + rand() * .18) * fade})`; ctx.lineWidth = .45 + rand() * 1.5;
        ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y);
        const lean = 5 + Math.sin(x * .022) * 12;
        ctx.bezierCurveTo(x - lean * .3, y + length * .22, x + lean * 1.7, y + length * .55, x + lean, y + length); ctx.stroke();
        if (i % 4 === 0) {
          ctx.strokeStyle = `rgba(244,237,216,${.09 * fade})`; ctx.lineWidth = 2 + rand() * 3;
          ctx.beginPath(); ctx.moveTo(x + 2, y + 6); ctx.quadraticCurveTo(x + lean, y + length * .6, x + lean + 2, y + length * .8); ctx.stroke();
        }
      }
      // Sparse ink dots collect along ledges, with the valley allowed to dissolve.
      for (let i = 0; i < 95 * detail; i++) {
        const point = ridge[Math.floor(rand() * ridge.length)];
        ctx.fillStyle = `rgba(36,51,42,${.12 + rand() * .18})`;
        ctx.beginPath(); ctx.ellipse(point[0] + rand() * 16, point[1] + 4 + rand() * 30, 1.4 + rand() * 4, .7 + rand() * 1.7, -.4, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      // The contour is broken in places, as if the brush had run a little dry.
      ctx.strokeStyle = `rgba(54,66,56,${alpha * .24})`; ctx.lineWidth = .8;
      for (let i = 2; i < ridge.length - 4; i += 6) {
        if (rand() < .3) continue;
        ctx.beginPath(); ctx.moveTo(...ridge[i]); ctx.lineTo(...ridge[i + 1]); ctx.lineTo(...ridge[i + 2]); ctx.stroke();
      }
    };
    mountain([[155, 441], [238, 338], [290, 348], [324, 287], [352, 309], [391, 235], [411, 249], [427, 307], [467, 321], [496, 371], [563, 403], [609, 466]], 610, .18, .45);
    mountain([[435, 609], [516, 527], [556, 469], [589, 488], [635, 415], [677, 399], [701, 428], [714, 481], [761, 503], [800, 552], [876, 573], [1000, 655]], 760, .3, .65);
    mountain([[-25, 737], [46, 665], [70, 604], [102, 599], [125, 507], [143, 484], [154, 371], [178, 343], [203, 353], [218, 284], [251, 271], [270, 219], [295, 229], [311, 286], [325, 298], [341, 381], [368, 411], [390, 487], [421, 514], [452, 570], [481, 565], [505, 635], [554, 677], [607, 740]], 884, .63, 1.2);
    // A few structural fissures distinguish the main massif's light and dark faces.
    ctx.strokeStyle = '#3d4e4148'; ctx.lineWidth = 1.3;
    for (const [x, y, reach] of [[267, 272, 197], [202, 380, 160], [334, 433, 155], [141, 525, 119]]) {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.bezierCurveTo(x - 8, y + reach * .25, x + 35, y + reach * .58, x + 18, y + reach); ctx.stroke();
    }
    // A reserved pale waterfall leads the eye down into open water and distant mist.
    ctx.strokeStyle = '#e8e1cfb3'; ctx.lineWidth = 3.6;
    ctx.beginPath(); ctx.moveTo(352, 496); ctx.bezierCurveTo(335, 560, 374, 588, 358, 642); ctx.bezierCurveTo(346, 682, 377, 712, 366, 755); ctx.stroke();
    for (let i = 0; i < 13; i++) {
      const x = 520 + rand() * 340, y = 790 + rand() * 140;
      ctx.strokeStyle = '#6c786c42'; ctx.lineWidth = .6 + rand() * .6;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.bezierCurveTo(x + 25, y - 2, x + 55, y + 2, x + 65 + rand() * 45, y); ctx.stroke();
    }
    // A path, tiny pavilion and leaning pines provide scale without filling the blank water.
    ctx.strokeStyle = '#4e5a4d66'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(112, 906); ctx.bezierCurveTo(224, 878, 322, 884, 418, 842); ctx.bezierCurveTo(484, 817, 564, 833, 624, 808); ctx.stroke();
    ctx.strokeStyle = '#435044'; ctx.lineWidth = 1.7;
    ctx.beginPath(); ctx.moveTo(611, 801); ctx.quadraticCurveTo(635, 795, 644, 783); ctx.quadraticCurveTo(658, 795, 679, 801);
    ctx.moveTo(619, 802); ctx.lineTo(672, 802); ctx.moveTo(626, 802); ctx.lineTo(626, 826); ctx.lineTo(665, 826); ctx.lineTo(665, 803); ctx.stroke();
    ctx.fillStyle = '#455246'; ctx.fillRect(646, 810, 5, 16);
    const pine = (x: number, y: number, height: number, lean: number) => {
      ctx.strokeStyle = '#35473b'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.bezierCurveTo(x - 7, y - height * .3, x + lean, y - height * .7, x + lean - 4, y - height); ctx.stroke();
      for (let b = 0; b < 7; b++) {
        const t = .22 + b * .105, yy = y - height * t, side = b % 2 ? 1 : -1, reach = height * (.23 - b * .018), xx = x + lean * t;
        ctx.lineWidth = .9; ctx.beginPath(); ctx.moveTo(xx - 2, yy + 8); ctx.quadraticCurveTo(xx + side * reach * .6, yy + 3, xx + side * reach, yy); ctx.stroke();
        for (let j = 0; j < 22; j++) {
          const cx = xx + side * reach + (rand() - .5) * 29, cy = yy - rand() * 9;
          ctx.strokeStyle = `rgba(37,55,43,${.22 + rand() * .35})`; ctx.lineWidth = .6;
          ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx - 4 + rand() * 8, cy - 2 - rand() * 5); ctx.stroke();
        }
      }
    };
    pine(136, 886, 142, 20); pine(197, 890, 95, -10); pine(88, 909, 86, 15);
    ctx.fillStyle = '#626854'; ctx.font = `36px ${brushFont}`; ctx.textAlign = 'center';
    ctx.fillText('山', 833, 150); ctx.fillText('居', 829, 191);
    ctx.fillStyle = '#9a634d'; ctx.fillRect(818, 215, 24, 27);
    ctx.strokeStyle = '#e8dbc0'; ctx.lineWidth = 1.5; ctx.strokeRect(822, 219, 16, 19);
    ctx.beginPath(); ctx.moveTo(830, 220); ctx.lineTo(830, 236); ctx.moveTo(823, 228); ctx.lineTo(837, 228); ctx.stroke();
  }, 1024);
}

/** Handwritten side slips, rendered with local brush faces and restrained ink variation. */
export function verseSlip(k: Kit, words: string) {
  return k.texture((ctx, size) => {
    const rand = random([...words].reduce((seed, word) => seed + word.charCodeAt(0), 24));
    ctx.fillStyle = '#e7dfcc'; ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 1900; i++) {
      ctx.fillStyle = i % 2 ? '#81745c09' : '#fff9e31a';
      ctx.fillRect(rand() * size, rand() * size, 1.4, .3 + rand());
    }
    // The physical strip is five times taller than wide: compensate before writing.
    ctx.save(); ctx.translate(size * .5, 0); ctx.scale(5, 1);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    [...words].forEach((word, i) => {
      ctx.save(); ctx.translate((rand() - .5) * size * .006, size * (.16 + i * .192));
      ctx.rotate((rand() - .5) * .035); ctx.scale(.94 + rand() * .07, .97 + rand() * .06);
      ctx.font = `${size * (.104 + rand() * .005)}px ${brushFont}`;
      const ink = ctx.createLinearGradient(-size * .06, -size * .06, size * .05, size * .06);
      ink.addColorStop(0, '#3c453bd9'); ink.addColorStop(.55, '#454e3ef0'); ink.addColorStop(1, '#5c634fca');
      ctx.fillStyle = ink; ctx.fillText(word, 0, 0); ctx.restore();
    });
    ctx.restore();
    const sealX = size * .42, sealY = size * .884;
    ctx.fillStyle = '#9b644d'; ctx.fillRect(sealX, sealY, size * .16, size * .032);
    ctx.strokeStyle = '#e4d7bd'; ctx.lineWidth = .7;
    ctx.strokeRect(sealX + size * .022, sealY + size * .0045, size * .116, size * .023);
    ctx.beginPath(); ctx.moveTo(size * .5, sealY + size * .005); ctx.lineTo(size * .5, sealY + size * .027); ctx.stroke();
  }, 512);
}
