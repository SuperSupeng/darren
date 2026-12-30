import { boot, hikingPose, stone } from './hike';

type Brush = CanvasRenderingContext2D;
const paths = new Map<string, Path2D>();
function paint(c: Brush, data: string, fill: string, line?: string) {
  let p = paths.get(data);
  if (!p) { p = new Path2D(data); paths.set(data, p); }
  c.fillStyle = fill; c.fill(p);
  if (line) { c.strokeStyle = line; c.lineWidth = 1; c.stroke(p); }
}
function oval(c: Brush, x: number, y: number, w: number, h: number, color: string) {
  c.beginPath(); c.ellipse(x, y, w, h, 0, 0, 2 * Math.PI); c.fillStyle = color; c.fill();
}
function stroke(c: Brush, x: number, y: number, cx: number, cy: number, endX: number, endY: number, width: number, color: string) {
  c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(cx, cy, endX, endY);
  c.lineWidth = width; c.strokeStyle = color; c.stroke();
}

function walker(c: Brush, step: number, t: number, dark: boolean, wave: number, wind: number, home = false, motion = 1) {
  const p = home ? { x: 1290, y: 561, scale: .45 } : stone(step - .5);
  const stride = home ? 0 : Math.cos(Math.PI * step);
  const pose = hikingPose(step,1,motion);
  const bob = home ? 0 : pose.bob;
  const shift = home ? 0 : pose.load;
  const ink = dark ? '#101327' : '#38272a';
  const edge = dark ? '#ffbc56' : '#ffe4a5';
  const orange = dark ? '#8c3419' : '#cd4a19';
  const shade = dark ? '#492017' : '#8d3015';
  const skin = dark ? '#b66531' : '#dc8851';
  c.save(); c.translate(p.x, p.y); c.scale(p.scale, p.scale);
  oval(c, 15, 3, 36, 5, '#12163355');
  oval(c, 5, 1, 21, 4, '#09163373');
  const leg = (side: -1 | 1) => {
    const foot = home ? { x: p.x + side * 5, y: p.y, lift: 0 } : boot(step, side);
    const x = (foot.x - p.x) / p.scale, y = (foot.y - p.y) / p.scale;
    const hipX = side * 9 + shift;
    const hipY = -92 + bob + (home ? 0 : hikingPose(step,side).hip);
    const knee = (x + hipX) / 2 + foot.lift * (5 + side * 3);
    const bend = (hipY + y - 18) / 2 - 7 * foot.lift;
    c.save(); c.translate(x, y); c.rotate(-side * .12 + foot.lift * .35);
    paint(c, 'M-7 -20L6 -20 8 -10 9 -3 6 0 -6 0 -8 -5Z', '#5c3826', ink);
    paint(c, 'M-7 -16L-3 -18 -5 -8 0 -5 -6 -6Z', '#c87d43');
    oval(c, .3, -3, 8, 2.8 + foot.lift * 4, '#281f22');
    c.restore();
    const pants = dark ? '#5b5060' : side > 0 ? '#998774' : '#b6a18a';
    stroke(c, hipX, hipY, knee, bend, x, y - 20, 19, ink);
    stroke(c, hipX, hipY-1, knee, bend+1, x, y - 21, 17.5, pants);
    stroke(c, hipX-7, hipY+3, knee - 8, bend-5, x - 6, y - 19, 2.5, edge);
    stroke(c, hipX+5, hipY+5, knee + 7, bend+1, x + 6, y - 18, 3.6, '#21162350');
    stroke(c, knee - 6, bend-1, knee - 2, bend+3, knee + 5, bend+4, 2, '#34233582');
    stroke(c, x - 7, y - 16, x, y - 20, x + 7, y - 17, 3, dark ? '#9a7355' : '#cfb799');
  };
  leg(stride > 0 ? -1 : 1); leg(stride > 0 ? 1 : -1);
  c.translate(shift + Math.sin(t * 1.7) * .75, -98 + bob + Math.sin(t * 2.6) * 1.55);
  c.rotate(.022 * Math.sin(t * 1.7) + stride * .016 * motion + wind * .025);
  // Sleeves hinge at the shoulder and elbow. He raises his right hand in greeting.
  for (const side of [-1, 1] as const) {
    const arm = hikingPose(step,side,home ? 0 : motion);
    const hello = side > 0 ? wave : 0;
    c.save(); c.translate(side * 18, -54 + arm.shoulder); c.scale(side, 1);
    c.rotate(arm.sleeveAngle - .8 * hello + .025 * Math.sin(t * 2));
    stroke(c, 0, 0, 3, 10, 3, 29, 17, ink);
    stroke(c, 0, 0, 3, 10, 3, 29, 15, side < 0 ? orange : shade);
    stroke(c, 5, 0, 10, 13, 9, 27, 1.6, side < 0 ? edge : orange);
    c.translate(3, 29); c.rotate(arm.elbowAngle - hello * (1.95 + .35 * Math.sin(t * 11)));
    const reach = arm.reach;
    stroke(c, 0, 1, -2, 14, 0, reach, 8, ink);
    stroke(c, 0, 1, -2, 14, 0, reach, 6.5, skin);
    oval(c, 0, reach + 3, 4, 7, skin);
    stroke(c, -2, reach, -6, reach + 2, -4, reach + 5, 2.2, skin);
    paint(c, 'M-8 -4L7 -6 9 2 6 5 7 11Q0 15 -7 12L-8 8 -6 7Z', orange, shade);
    paint(c, 'M-7 1L8 4 1 5 -6 5Z', shade);
    c.restore();
  }
  paint(c, 'M-12 -68Q-24 -63 -22 -48L-20 -15 -23 6Q-4 12 22 5L18 -11 22 -53Q21 -67 9 -68Z', orange, ink);
  paint(c, 'M-8 -59L14 -66 22 -51 18 -12 22 5 -5 7 -19 0 7 -3Z', shade);
  paint(c, 'M-11 -72L12 -72 15 -65 9 -60 -11 -61 -15 -68Z', orange, ink);
  stroke(c, -19, -60, -25, -56, -22, -45, 2, edge);
  // Loose end of the neckerchief trails behind the collar.
  stroke(c, -8, -64, -30, -68 + wind * 10, -43 + wind * 6, -57 + wind * 10 + Math.sin(t * 5) * 4, 4.5, '#f36129');
  c.save(); c.translate(1 + 2 * Math.sin(t * 1.4), -74);
  c.rotate(.08 * Math.sin(t * 1.7) + .18 * wave);
  oval(c, 0, -4, 11, 11, skin);
  paint(c, 'M-12 -6L-15 -7 -12 -11 -14 -11 -9 -17 -11 -19 -4 -19 -1 -23 0 -20 8 -22 7 -19 14 -14 12 -13 16 -10 12 -6 13 -2 9 -3 6 3 -7 3 -9 -2 -12 -1Z', '#151827', '#181825');
  paint(c, 'M-13 -10L-8 -17 -3 -18 -5 -16 2 -19 6 -18 -1 -14 -4 -14 -8 -9Z', dark ? '#684138' : '#383745');
  stroke(c, -13, -11, -10, -22, 2, -20, 1.4, edge);
  if (home) {
    // At the door he has set the pack down and turned to face the visitor.
    paint(c, 'M-10 -7L-6 -12 -3 -10 2 -12 9 -8 10 -1Q7 8 0 8Q-8 7 -10 -1Z', '#efab71', ink);
    for (const side of [-1, 1]) oval(c, 4 * side, -4, 1.4, 1.6, ink);
    stroke(c, -3, 2, 0, 5, 3, 2, 1.1, ink);
    c.restore();
    paint(c, 'M-11 -61L0 -51 11 -61 4 5 -6 5Z', '#fff2ca', shade);
    stroke(c, -13, -21, -9, -22, -7, -17, 2, ink);
    stroke(c, 13, -21, 9, -22, 7, -17, 2, ink);
    c.restore();
    return;
  }
  c.restore();
  c.save(); c.translate(-1.9 * stride * motion, Math.cos(2.7 * t));
  for (const s of [-1, 1]) stroke(c, s * 16, -61, s * 7, -54, s * 13, -35, 5.5, '#22282c');
  paint(c, 'M-15 -45Q-13 -53 1 -52Q17 -52 16 -39L19 -11Q14 -3 -16 -6L-19 -15Z', dark ? '#141f2d' : '#23353c', ink);
  paint(c, 'M-13 -48L8 -51 14 -46 9 -37 -12 -36 -16 -42Z', dark ? '#303243' : '#435055', '#151c22');
  paint(c, 'M-11 -31L10 -32 12 -14 -11 -13Z', '#192931', '#526062');
  for (const s of [-1, 1]) {
    stroke(c, 9 * s, -44, 5 * s, -31, 8 * s, -10, 2.4, '#121b20');
    c.fillStyle = '#be9151'; c.fillRect(8 * s - 1.5, -37, 3.5, 3);
  }
  stroke(c, -17, -38, -19, -22, -16, -12, 1.5, '#db9f56');
  c.restore(); c.restore();
}

function wanderingDog(c: Brush, step: number, t: number, dark: boolean, attention: number, motion: number) {
  const p = stone(step);
  const phase = step * 6.5, hop = Math.sin(phase) ** 2 * motion;
  const wool = dark ? '#e8d7bd' : '#fffdf2', shadow = dark ? '#797288' : '#b6aca6';
  const edge = dark ? '#ffd684' : '#fffce4';
  c.save(); c.translate(p.x + 34 * p.scale, p.y); c.scale(p.scale, p.scale);
  oval(c, 6, 1, 23, 3.8, '#15214077');
  for (const side of [-1, 1]) {
    const swing = Math.sin(phase) * side * motion;
    stroke(c, side * 9 + 5, -26, side * 9 + 8, -15, side * 9 + 7, -7 + swing * 5, 6, shadow);
    stroke(c, side * 8, -21, side * 10, -13, side * 8 - 1, -4 - swing * 4, 8, shadow);
    stroke(c, side * 8 - 2, -19, side * 9 - 3, -13, side * 8 - 3, -4 - swing * 4, 4.5, wool);
  }
  c.translate(0, -25 - hop * 3 - Math.sin(t * 3.4) - attention * 4);
  c.save(); c.translate(6 - attention * 10, -18 + Math.sin(t * 1.8) * 2);
  c.rotate(-attention * .37 + Math.sin(t * 2.2) * .12);
  oval(c, 0, 0, 14, 13.5, shadow);
  oval(c, -1, -2, 13, 13, wool);
  for (const s of [-1, 1]) {
    oval(c, s * (12 + Math.sin(t * 7)), 1, 4.8, 8, shadow);
    oval(c, s * (12 + Math.sin(t * 7)) - 1, -.5, 4, 6.5, dark ? '#d1ac8c' : '#eadac3');
  }
  if (attention > .35) {
    oval(c, -12, 2, 6, 4.5, wool); oval(c, -16, 0, 2.7, 2.2, '#251f26'); oval(c, -8, -3, 1.6, 2, '#251f26');
  }
  stroke(c, -9, 9, 0, 12, 9, 8, 3.4, '#b13a22');
  c.restore();
  paint(c, 'M-13 8Q-21 -5 -12 -12Q-13 -19 -2 -18Q6 -23 11 -16Q20 -11 15 3Q14 13 4 11Q-9 14 -13 8Z', shadow, '#756661');
  paint(c, 'M-13 7Q-19 0 -12 -10Q-13 -17 -3 -17Q4 -23 11 -15L15 -7 10 -9 12 -3 6 -6 6 0 2 -2 -1 8 -4 3 -7 11Z', wool);
  // Curled tail swings from the rump, faster when the pointer approaches.
  c.rotate(.87 * Math.sin(t * 7.8) + attention * .47 * Math.sin(t * 13) - .5);
  stroke(c, -5, 0, -17, -13, -6, -20, 9, shadow);
  stroke(c, -6, -2, -17, -15, -6, -20, 7, edge);
  oval(c, -6, -19, 5.3, 4.6, edge);
  c.restore();
}

export function drawTravelers(c: Brush, time: number, man: number, dog: number, dark: boolean, greeting: number, wind: number, motion: number, dogMotion: number) {
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  const glance = Math.max(0, Math.sin(time * 1.5 - 2.1)) ** 4;
  wanderingDog(c, dog, time, dark, Math.max(glance, greeting), dogMotion);
  walker(c, man, time, dark, Math.max(greeting, Math.max(0, Math.sin(time * .58 - 1)) ** 14) * (1 - motion), wind, false, motion);
  c.restore();
}


// The doorstep is a separate pose. Its feet stay still while the head follows
// the visitor, and the curled tail waves behind the body.
export function welcome(c: Brush, time: number, dark: boolean, greeting: number, wind: number) {
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  const wave = Math.max(0, Math.cos(time * 1.4 + 1.9)) ** 3;
  walker(c, 0, time, dark, Math.max(wave, greeting), wind, true);
  c.translate(1313, 570); c.scale(.47, .47);
  const coat = dark ? '#ffdeb1' : '#fff8de';
  oval(c, 4, 0, 22, 4, '#14132970');
  stroke(c, 9, -22, 21, -26, 20 + Math.sin(time * 8) * 9, -37, 8, coat);
  oval(c, 0, -19, 14, 17, '#c7af96');
  for (const side of [-1, 1]) stroke(c, 7 * side, -16, 7 * side, -9, 8 * side, -3, 8, coat);
  stroke(c, -10, -30, 0, -25, 10, -30, 5, '#ce4423');
  c.translate(0, -42 + Math.sin(time * 3.5) * 1.5); c.rotate(.24 * Math.sin(time * 2.4));
  oval(c, 0, 0, 16, 15, coat);
  for (const side of [-1, 1]) {
    oval(c, 15 * side, 0, 5, 9, '#d3a883');
    oval(c, 6 * side, -2, 2, 2.6, '#242033');
  }
  oval(c, 0, 5, 3.5, 2.5, '#302732');
  c.restore();
}
