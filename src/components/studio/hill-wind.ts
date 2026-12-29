type Brush = CanvasRenderingContext2D;
type Gust = (x: number, y: number) => number;

// From the exposed ridge on the right the wind travels left, down the slope.
export function breeze(x: number, t: number) {
  const phase = t * 1.85 + x * .008;
  return .55 * Math.sin(phase) + .31 * Math.sin(phase * .54 + 1.6) + .14 * Math.sin(phase * 2.4);
}

function windsock(c: Brush, t: number, dark: boolean, gust: number) {
  const wind = breeze(1114, t);
  const angle = -.16 + wind * .25 + gust * .35 + .115 * Math.sin(t * 3);
  c.save(); c.translate(1130, 283); c.rotate(angle);
  c.beginPath(); c.moveTo(-15, -8); c.lineTo(0, 0); c.lineTo(-15, 8);
  c.strokeStyle = dark ? '#8b7b75' : '#324862'; c.lineWidth = 1.1; c.stroke();
  c.translate(-15, 0);
  // Travelling waves grow towards the open end. Adjacent stripes share the
  // same edge samples so the sleeve stays connected even in strong gusts.
  const sample = (u: number) => {
    const phase = u * 8.8 - t * 6.3;
    const y = u * ((7 + gust * 4) * Math.sin(phase) + 2 * Math.sin(phase * 1.7)) + u * u * (9 - 9 * wind);
    return { x: -(95 + wind * 7) * u, y, r: 8.6 - u * 6.4 };
  };
  const points = Array.from({ length: 29 }, (_, i) => sample(i / 28));
  for (let band = 0; band < 7; band++) {
    const first = band * 4;
    const center = points[first + 2];
    const dye = c.createLinearGradient(0, center.y - center.r, 0, center.y + center.r);
    const colors = band % 2 ? (dark ? ['#ffd997', '#e8bb98', '#766579'] : ['#fffde3', '#ffedd6', '#d09983'])
      : (dark ? ['#ff9737', '#cc3d1a', '#641d25'] : ['#ffb250', '#ff5419', '#ab301d']);
    dye.addColorStop(0, colors[0]); dye.addColorStop(.42, colors[1]); dye.addColorStop(1, colors[2]);
    c.beginPath();
    for (let i = first; i <= first + 4; i++) {
      const { x, y, r } = points[i]; c.lineTo(x + .45, y - r);
    }
    for (let i = first + 4; i >= first; i--) {
      const { x, y, r } = points[i]; c.lineTo(x - .4, y + r);
    }
    c.closePath(); c.fillStyle = dye; c.fill();
    c.strokeStyle = dye; c.lineWidth = .85; c.stroke();
  }
  c.beginPath(); c.ellipse(0, 0, 2.6, 8.8, 0, 0, 6.29); c.fillStyle = '#8c2d1a'; c.fill();
  c.strokeStyle = '#ffb162'; c.lineWidth = 1; c.stroke();
  c.restore();
}

// Brush a set of irregular needle clusters once. Branches pivot at their
// actual forks, then the smaller shoots flex independently along each bough.
const boughs = [
  [1510, 275, 1474, 248], [1495, 269, 1528, 244], [1514, 282, 1579, 271],
  [1492, 270, 1400, 290], [1450, 299, 1386, 321], [1418, 318, 1330, 342],
  [1578, 376, 1531, 332], [1548, 352, 1463, 362], [1564, 362, 1607, 326],
  [1593, 350, 1663, 363], [1554, 404, 1495, 395], [1510, 402, 1407, 433],
];
function tipBrush(palette: string[], seed: number) {
  const sheet = document.createElement('canvas');
  sheet.width = 106; sheet.height = 76;
  const c = sheet.getContext('2d')!;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  c.scale(2, 2); c.translate(26, 22);
  for (let i = 0; i < 44; i++) {
    const x = (rnd() - .5) * 40, y = rnd() * 10 + Math.abs(x) * .27 - 8 - i * .14;
    c.beginPath(); c.ellipse(x, y, 1.4 + rnd() * 1.7, 2.6 + rnd() * 3.4, rnd() * 1.8 - .5, 0, 6.29);
    c.fillStyle = palette[Math.min(3, Math.floor(i / 15 + rnd()))]; c.fill();
  }
  return sheet;
}

export function createWindLayers(c: Brush) {
  const brushes = [
    ['#133636','#254c34','#416a34','#7aa139'], ['#30512c','#5f8328','#8eb233','#d3d957'],
    ['#031225','#041e2a','#07312c','#205046'], ['#091e2e','#153532','#3b5b2b','#b4a932'],
    ['#233029','#525229','#898120','#ffc22c'], ['#655016','#ad771a','#eda41d','#ffdf53'],
  ].map((colors, i) => tipBrush(colors, i * 73 + 566));
  return (t: number, dark: boolean, gold: boolean, gust: Gust) => {
    windsock(c, t, dark, gust(1060, 290));
    c.save();
    for (const [i, [x, y, tx, ty]] of boughs.entries()) {
      const strength = breeze(tx, t) + 1.2 * gust(tx, ty);
      const swing = strength * .143 + .055 * Math.sin(t * 2.5 + i * .71);
      const sign = Math.sign(tx - x);
      c.save(); c.translate(x, y); c.rotate(swing * sign);
      const dx = tx - x, dy = ty - y;
      c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(dx * .56, dy * .82 + 8, dx, dy);
      c.strokeStyle = dark ? '#081223' : '#413a2d'; c.lineWidth = 2.4; c.stroke();
      for (let j = 0; j < 5; j++) {
        const u = .36 + j * .17;
        const flex = (Math.sin(t * 3.8 + i + j * .84) * .8 + strength) * u;
        c.save(); c.translate(dx * u + flex * 3, dy * u + (j % 2 ? -5 : 1) + flex * 2);
        c.rotate((dy / dx) * .6 + flex * .18);
        const lit = (sign < 0 || i === 1) && j > 1;
        const brush = brushes[(dark ? 2 : gold ? 4 : 0) + Number(lit)];
        const scale = 1.08 - .094 * j;
        c.scale(scale, scale); c.drawImage(brush, -26, -22, 53, 38); c.restore();
      }
      c.restore();
    }
    c.restore();
  };
}
