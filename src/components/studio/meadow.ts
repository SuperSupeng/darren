import { advanceTrail, approach, stone } from './hike';
import { breeze, createWindLayers } from './hill-wind';
import { drawTravelers, welcome } from './travelers';

// Draw the living foreground in the illustration's coordinate system. Every
// blade is anchored at its root. A moving pointer imparts a local, fading gust.
export function startMeadow(canvas: HTMLCanvasElement, stage: HTMLElement, animate: boolean) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const c = ctx;
  const ending = stage.classList.contains('home-ending');
  const drawWind = createWindLayers(c);
  let travel = Number(stage.style.getPropertyValue('--hike')) || 0;
  let step = approach(0, travel).man, motion = 0;
  let greetingAt = -10;
  let lastInput = travel, changedAt = 0;
  const width = 1672, height = 941;
  let seed = 384;
  const random = () => (seed = Math.imul(seed, 16807) >>> 0) / 4294967296;
  const blades = Array.from({ length: 620 }, () => {
    const x = random() * width;
    const path = x > 838 && x < 1135;
    const low = x < 605 ? 903 - x * .05 : x < 865 ? 895 - (x - 605) * .52
      : path ? 1040 : 734 - (x - 1135) * .39;
    const y = low + random() * (height - low + 35);
    const depth = Math.max(.2, (y - 480) / 480);
    return {
      x, y, phase: random() * 6.28, length: (32 + random() * 94) * depth,
      hue: Math.floor(random() * 5), thickness: (1 + random() * 4) * depth,
      flower: random() < .075, path,
    };
  }).filter(blade => !blade.path && !(blade.x > 1135 && blade.x < 1235 && blade.y < 807)).sort((a, b) => a.y - b.y);
  const motes = Array.from({ length: 34 }, () => ({
    x: random() * width, y: 130 + random() * 770, phase: random() * 6.28,
    speed: 15 + random() * 38, size: 1.5 + random() * 5.5,
  }));
  const day = ['#dce885', '#acc957', '#618733', '#41682d', '#fff6ad'];
  const gold = ['#ffdb64', '#dd9e24', '#947622', '#50432b', '#fff5c1'];
  const night = ['#415873', '#365260', '#304b4b', '#112c39', '#7a8b80'];
  let pointer: { x: number; y: number; time: number } | null = null;
  type Gust = { x: number; y: number; dx: number; dy: number; birth: number; size: number };
  const gusts: Gust[] = [];
  let frame = 0, time = 0, previous = 0, visible = false, tilt = 0;
  let left = 0, right = width;
  const resize = () => {
    const resolution = Math.min(1, canvas.clientWidth * 1.4 / width);
    // On portrait screens render only the central, visible slice, plus overscan.
    const proportion = stage.clientWidth / canvas.clientWidth;
    left = Math.max(0, Math.floor(width * (.5 - proportion * .5) - 32));
    right = Math.min(width, Math.ceil(width * (.68 + proportion * .5) + 32));
    canvas.width = Math.max(1, Math.round(width * resolution));
    canvas.height = Math.max(1, Math.round(height * resolution));
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
  };
  function onMove(e: PointerEvent) {
    if (!visible || (e.pointerType === 'touch' && e.type !== 'pointerdown')) return;
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * width / rect.width;
    const y = (e.clientY - rect.top) * height / rect.height;
    const now = performance.now();
    const hiker = ending ? { x: 1290, y: 561, scale: .5 } : stone(step-.5);
    if (Math.abs(x - hiker.x - 12) < 80 && y > hiker.y - 200 * hiker.scale && y < hiker.y + 32 && time - greetingAt > 2.3) greetingAt = time;
    if (e.type === 'pointerdown') {
      if (gusts.length >= 16) gusts.shift();
      gusts.push({ x, y, dx: -1, dy: -.16, birth: time, size: 2.5 });
    }
    if (pointer) {
      const dt = Math.max(12, now - pointer.time);
      const dx = x - pointer.x, dy = y - pointer.y, speed = Math.hypot(dx, dy);
      if (speed < 14) return;
      if (dt < 155) {
        gusts.push({ x, y, dx: dx / speed, dy: dy / speed, birth: time, size: Math.min(1, speed / dt / 2) });
        if (gusts.length > 16) gusts.shift();
      }
    }
    pointer = { x, y, time: now };
  }
  function draw(now: number) {
    if (animate) frame = requestAnimationFrame(draw);
    const input = Number(stage.style.getPropertyValue('--hike')) || 0;
    if (input !== lastInput) { changedAt = now; lastInput = input; }
    // Finish the last step after a scroll stops instead of leaving a boot in the air.
    const target = now - changedAt > 165 ? Math.round(input * 11) / 11 : input;
    if (animate && now - previous < (Math.abs(travel - target) > .001 ? 12 : 22)) return;
    const dt = Math.min((now - previous) / 1000, .065);
    time = animate ? time + dt : 2.5;
    previous = now;
    const next = approach(time,target);
    const prior = step;
    step = animate ? advanceTrail(prior,next.man,dt) : next.man;
    motion += (Math.min(1,Math.abs(step-prior)/Math.max(.001,dt)) - motion) * (1-Math.exp(-dt*10));
    travel = Math.max(0, Math.min(1,(step-approach(time,0).man)/11));
    const progress = Number(stage.style.getPropertyValue('--end-progress') || 1);
    const dawn = stage.dataset.destination === 'dawn';
    const dusk = ending
      ? Number(stage.style.getPropertyValue('--nightfall') || (dawn ? 0 : 1)) > .5
      : stage.dataset.night === 'true';
    tilt += ((dusk ? 1 : 0) - tilt) * .16;
    const golden = ending && !dusk && (dawn || progress > .14);
    const colors = dusk ? night : golden ? gold : day;
    c.clearRect(0, 0, width, height);
    while (gusts.length && time - gusts[0].birth > 1.2) gusts.shift();
    function wind(x: number, y: number) {
      let force = 0;
      for (const g of gusts) {
        const age = time - g.birth;
        const dx = x - g.x - age * g.dx * 180, dy = y - g.y - age * g.dy * 120;
        force += Math.max(0, 1 - (dx * dx + dy * dy) / 38500) * (1 - age / 1.2) * g.size * g.dx;
      }
      return Math.tanh(force * .45);
    }
    drawWind(time, dusk, golden, wind);
    const greeting = Math.sin(Math.PI * Math.min(1, (time - greetingAt) / 1.85)) ** 2;
    if (ending) welcome(c, time, dusk, greeting, wind(1290, 560) + breeze(1290, time));
    else drawTravelers(c, time, step, approach(time, travel).dog, dusk, greeting, wind(1080, 700) + breeze(1080, time), motion);
    if (dusk) {
      for (let i = 0; i < 30; i++) {
        const x = 35 + i * 37, y = 25 + i * 127 % 359;
        const glint = Math.max(0, Math.sin(time * 1.67 + i * 2.31)) ** 7;
        c.globalAlpha = glint * .88;
        c.fillStyle = i % 3 ? '#dff2ff' : '#ffe8bd';
        c.fillRect(x - 3, y, 7, 1);
        c.fillRect(x, y - 3, 1, 7);
      }
    }
    // Reflections skip across the reservoir.
    c.fillStyle = dusk ? '#ffe5ad' : '#faffff';
    for (let i = 0; i < 42; i++) {
      const x = 247 + ((i * 97) % 218), y = 739 + Math.sin(i * 32) * 13 + i % 12;
      const flash = Math.max(0, Math.sin(i * 17 + time * 2.2));
      c.globalAlpha = flash ** 6 * .76;
      c.fillRect(x, y, 3 + flash * (i % 10), 1.3);
    }
    for (const b of blades) {
      const { x, y, length, phase, thickness } = b;
      if (x < left || x > right) continue;
      const wave = breeze(x, time) * .46 + Math.sin(phase + time * 2.4) * .095;
      const bend = .19 + wave + wind(x, y) * .97;
      const tip = x + length * bend, top = y - length * (1 - .31 * bend * bend);
      c.globalAlpha = .62 - tilt * .15;
      c.fillStyle = colors[b.hue];
      c.beginPath(); c.moveTo(x - thickness, y);
      c.quadraticCurveTo(x + length * bend * .28 - thickness, y - length * .69, tip, top);
      c.quadraticCurveTo(x + length * bend * .28 + thickness, y - length * .65, x + thickness, y);
      c.fill();
      if (b.flower && length > 47) {
        c.fillStyle = dusk ? '#eebd75' : b.hue % 2 ? '#fff7dd' : '#ff532b';
        c.beginPath(); c.ellipse(tip, top, thickness * 1.55, thickness * .94, bend * .9, 0, 6.29); c.fill();
      }
    }
    // Petals tumble in three dimensions at different depths.
    for (const m of motes) {
      const x = width + 32 - (m.x + time * m.speed) % (width + 64);
      const y = m.y + Math.sin(time * .95 + m.phase) * 28;
      const drift = wind(x, y);
      c.globalAlpha = (.45 + Math.sin(time * 1.8 + m.phase) * .32) * (y < 460 ? .55 : 1);
      c.fillStyle = dusk ? '#ffde80' : m.phase < 1.7 ? '#ff6635' : '#fffacf';
      c.beginPath();
      c.ellipse(x + drift * 90, y - Math.abs(drift) * 40, m.size * (dusk ? .38 : 1), 1.3 + Math.sin(time * 3 + m.phase), m.phase + time + drift, 0, 6.29);
      c.fill();
    }
    // Fine arcs follow the direction and speed of the user's gesture.
    let i = 0;
    for (const g of gusts) {
      if (i++ % 3 !== 0) continue;
      const life = (time - g.birth) / 1.2;
      c.save(); c.translate(g.x, g.y); c.rotate(Math.atan2(g.dy, g.dx));
      c.translate(life * 255, -life * 52);
      c.globalAlpha = (1 - life) ** 2 * .53 * g.size;
      c.strokeStyle = '#fff'; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(-98, 2); c.bezierCurveTo(-42, -28, 21, 18, 95, -12); c.stroke();
      c.globalAlpha *= .68;
      c.beginPath(); c.moveTo(-55, 12); c.quadraticCurveTo(-4, 6, 46, 11); c.stroke();
      c.fillStyle = dusk ? '#ffe792' : '#fffbd2';
      c.beginPath(); c.ellipse(97, -13, 6, 2.2, -.35, 0, 6.29); c.fill();
      c.restore();
    }
    c.globalAlpha = 1;
  }
  function sync() {
    cancelAnimationFrame(frame);
    if (visible && !document.hidden) { previous = performance.now(); frame = requestAnimationFrame(draw); }
  }
  const updateStill = () => { resize(); draw(performance.now()); };
  if (!animate || !window.IntersectionObserver || !window.ResizeObserver) {
    animate = false;
    updateStill();
    const observer = new MutationObserver(updateStill);
    observer.observe(stage, { attributes: true, attributeFilter: ['data-night', 'data-destination'] });
    return () => { observer.disconnect(); ctx.clearRect(0, 0, width, height); };
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) {
      travel = Number(stage.style.getPropertyValue('--hike')) || 0;
      step = approach(time,travel).man;
    }
    sync();
  });
  const sizing = new ResizeObserver(resize);
  resize(); sizing.observe(canvas); observer.observe(stage);
  document.addEventListener('visibilitychange', sync);
  stage.addEventListener('pointermove', onMove);
  stage.addEventListener('pointerdown', onMove);
  return () => {
    cancelAnimationFrame(frame); observer.disconnect(); sizing.disconnect();
    document.removeEventListener('visibilitychange', sync);
    stage.removeEventListener('pointermove', onMove);
    stage.removeEventListener('pointerdown', onMove);
    ctx.clearRect(0, 0, width, height);
  };
}
