import { projectContour } from './cut-paper';
import { traceFlight } from './flight';

// Read layout once per frame. Keep scrolling native, including momentum, keyboard
// navigation and back/forward restoration. Stop requesting frames at rest.
const clamp = (value: number) => Math.max(0, Math.min(value, 1));
export function ramp(value: number, start: number, end: number) {
  const t = clamp((value - start) / (end - start));
  return t * t * (3 - 2 * t);
}

export function revealAt(top: number, height: number, viewport: number) {
  const half = Math.min(viewport * .17, height * .34);
  return ramp(viewport * .54 - top, -half, half);
}

export function endingLight(progress: number, dawn: boolean) {
  return dawn
    ? { golden: 1, night: 1 - ramp(progress, .06, .95) }
    : { golden: ramp(progress, .02, .46), night: ramp(progress, .41, .96) };
}

// Cue whole lines, so that stopping mid-scroll never leaves half a word on screen.
export function endingScene(amount: number, dawn: boolean) {
  const progress = ramp(amount, .1, .99);
  const { golden, night } = endingLight(progress, dawn);
  const lightReached = dawn ? night <= .5 : night >= .2;
  const inscription = progress < .21 ? 'sky' : !lightReached ? 'mind' : progress < .79 ? 'worlds' : 'signed';
  return { progress, golden, night, inscription };
}

// Pointer movement offsets only the paper layers, leaving text and hit areas fixed.
// Scroll position and pointer offsets use different transform properties.
function attachPaperMotion(root: HTMLElement) {
  const layers = root.querySelectorAll<HTMLElement>('.studio-portrait, .studio-reel, .studio-purpose-podcast, .studio-purpose-services');
  const events = new AbortController();
  const options = { signal: events.signal, passive: true };
  let frame = 0;
  function reset(layer: HTMLElement) {
    cancelAnimationFrame(frame);
    layer.style.removeProperty('--paper-x');
    layer.style.removeProperty('--paper-y');
  }
  for (const layer of layers) {
    layer.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = layer.getBoundingClientRect();
        const x = clamp((e.clientX - rect.left) / rect.width);
        const y = clamp((e.clientY - rect.top) / rect.height);
        layer.style.setProperty('--paper-x', (2 * x - 1).toFixed(3));
        layer.style.setProperty('--paper-y', (2 * y - 1).toFixed(3));
      });
    }, options);
    layer.addEventListener('pointerleave', () => reset(layer), options);
  }
  return () => { events.abort(); layers.forEach(reset); };
}

export function mountStudioScroll(root: HTMLElement) {
  const removePaperMotion = attachPaperMotion(root);
  const sequence = root.querySelector<HTMLElement>('.summit-sequence');
  const hero = root.querySelector<HTMLElement>('.studio-stage');
  const profile = root.querySelector<HTMLElement>('.studio-profile');
  const reel = root.querySelector<HTMLElement>('.studio-reel');
  const contour = root.querySelector<SVGPathElement>('.project-contour');
  const cards = [...root.querySelectorAll<HTMLElement>('.studio-purpose-case')];
  const shots = [...root.querySelectorAll<HTMLElement>('.studio-shot')];
  const markers = [...root.querySelectorAll<HTMLElement>('.studio-reel-index a')];
  const mail = root.querySelector<HTMLElement>('.studio-mail');
  const record = root.querySelector<HTMLElement>('.studio-purpose-podcast');
  const beats = [...root.querySelectorAll<HTMLElement>('.studio-purpose-heading, .studio-purpose-note, .studio-inquiry, .studio-purpose-services a')];
  const flight = traceFlight(root);
  let remeasure = true;
  const header = root.parentElement?.querySelector<HTMLElement>('.spatial-header');
  const wide = window.matchMedia('(min-width: 900px) and (min-height: 600px)');
  const ending = root.parentElement?.querySelector<HTMLElement>('.home-ending');
  const touched = new Set<HTMLElement>();
  const set = (node: HTMLElement | null | undefined, name: string, n: number) => {
    if (!node) return;
    const value = n.toFixed(4);
    if (node.style.getPropertyValue(name) === value) return;
    touched.add(node);
    node.style.setProperty(name, value);
  };
  let frame = 0;
  let selected = -1, lastOutline = -1;

  function update() {
    frame = 0;
    const vh = window.innerHeight;
    const pageHeight = document.documentElement.scrollHeight;
    if (remeasure) { flight?.measure(); remeasure = false; }
    const intro = sequence?.getBoundingClientRect();
    const pinned = hero?.getBoundingClientRect();
    const about = profile?.getBoundingClientRect();
    const letter = mail?.getBoundingClientRect();
    const journal = record?.getBoundingClientRect();
    const final = ending?.getBoundingClientRect();
    const rows = cards.map(card => card.getBoundingClientRect());
    const starts = beats.map(node => node.getBoundingClientRect());
    const desktop = wide.matches;
    set(header, '--page-progress', clamp(window.scrollY / Math.max(1, pageHeight - vh)));

    if (final && ending) {
      // A collapsed mobile browser toolbar can make the viewport taller than 100svh.
      const amount = (vh - final.top) / Math.max(1, Math.min(vh, final.height));
      const { progress, golden, night, inscription } = endingScene(amount, ending.dataset.destination === 'dawn');
      set(ending, '--end-progress', progress);
      set(ending, '--nightfall', night);
      set(ending, '--golden', golden);
      ending.toggleAttribute('data-animating', amount > 0);
      if (ending.dataset.inscription !== inscription) ending.dataset.inscription = inscription;
      set(ending, '--end-bloom', ramp(amount, -.12, .62));
    }
    if (intro && pinned) {
      const hold = Math.max(1, intro.height - pinned.height);
      const progress = clamp(-intro.top / hold);
      const release = clamp(-pinned.top / pinned.height);
      set(hero, '--pan', progress);
      set(hero, '--hike', clamp(-intro.top / (hold + pinned.height * .31)));
      set(hero, '--takeoff', ramp(progress, 0, .98));
      set(hero, '--release', release);
      hero?.toggleAttribute('data-departed', progress > .64);
    }
    if (about) {
      const arrival = 1 - about.top / vh;
      set(profile, '--land', ramp(arrival, .04, .75));
      set(profile, '--leave', ramp(-about.top / vh, .02, .88));
      flight?.follow(vh * .56 - about.top);
    }
    let active = 0, outline = 0;
    rows.forEach(({ top, height }, i) => {
      const amount = i === 0 ? 1 : revealAt(top, height, vh);
      if (amount >= .5) active = i;
      if (i) outline += amount;
      set(shots[i], '--reveal', amount);
      set(markers[i], '--fill', ramp(1 - top / vh, .23, .78));
      set(shots[i], '--pass', clamp((vh - top) / (vh + height)));
      set(shots[i], '--exit', i + 1 < rows.length ? revealAt(rows[i + 1].top, rows[i + 1].height, vh) : 0);
      set(cards[i], '--arrive', ramp(1 - top / vh, .01, .45));
      set(cards[i], '--pass', clamp((vh - top) / (vh + height)));
    });
    if (desktop && contour && outline !== lastOutline) {
      contour.setAttribute('d',projectContour(outline));
      set(reel,'--shape-step',outline);
      lastOutline = outline;
    }
    if (active !== selected) {
      selected = active;
      cards.forEach((card, index) => {
        const current = active === index;
        card.toggleAttribute('data-current', current);
        shots[index]?.toggleAttribute('data-current', current);
        markers[index]?.setAttribute('aria-current', String(current));
      });
    }
    if (letter) set(mail, '--open', ramp(1 - letter.top / vh, -.05, .58));
    if (journal) set(record, '--spin', clamp((vh - journal.top) / (vh + journal.height)));
    starts.forEach(({ top, height }, i) => {
      set(beats[i], '--rise-in', ramp(1 - top / vh, -.02, .37));
      set(beats[i], '--through', clamp((vh - top) / (vh + height)));
    });
    const mode = desktop && reel && shots.length === cards.length ? 'reel' : 'flow';
    if (mode !== root.dataset.scrollMode) {
      remeasure = true;
      root.dataset.scrollMode = mode;
      request();
    }
  }

  const request = () => { if (!frame) frame = requestAnimationFrame(update); };
  const layout = () => { remeasure = true; request(); };
  const resize = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(layout);
  const lighting = new MutationObserver(request);
  if (ending) lighting.observe(ending, { attributes: true, attributeFilter: ['data-destination'] });
  resize?.observe(root);
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', layout);
  window.addEventListener('pageshow', request);
  update();
  return () => {
    window.removeEventListener('scroll', request);
    window.removeEventListener('resize', layout);
    window.removeEventListener('pageshow', request);
    removePaperMotion();
    resize?.disconnect();
    lighting.disconnect();
    hero?.removeAttribute('data-departed');
    cancelAnimationFrame(frame);
    delete root.dataset.scrollMode;
    ending?.removeAttribute('data-animating');
    ending?.removeAttribute('data-inscription');
    for (const element of touched) {
      for (const name of ['--shape-step', '--fill', '--open', '--release', '--leave', '--nightfall', '--golden', '--through', '--hike', '--end-progress', '--end-bloom', '--page-progress', '--pan', '--takeoff', '--land', '--travel', '--reveal', '--exit', '--arrive', '--pass', '--spin', '--rise-in']) {
        element.style.removeProperty(name);
      }
    }
    [...cards, ...shots].forEach(node => node.removeAttribute('data-current'));
    markers.forEach(node => node.removeAttribute('aria-current'));
  };
}
