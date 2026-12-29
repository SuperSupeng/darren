// A separate leg per chapter keeps the plane in the margins while reading.
// Only cross the sheet where there is a gap between sections.
export function flightLegs(width: number, gutter: number, gaps: number[], end: number) {
  const inset = gutter * .48;
  const halfTurn = Math.min(gutter * .58, 48);
  let x = width - inset, y = 0;
  const legs: { path: string; from: number; to: number; crossing: boolean }[] = [];
  const add = (to: number, path: string, crossing = false) => {
    legs.push({ path, from: y, to, crossing });
    y = to;
  };
  const crossingHeight = Math.min(220, width * .26);
  for (const [i, gap] of gaps.entries()) {
    const dir = i % 2 ? 1 : -1;
    const next = width - x;
    const middle = width * (i % 2 ? .43 : .57);
    const h = Math.min(54, width * .087);
    const w = h * dir;
    const bend = Math.min(130, width * .17);
    const spread = Math.min(crossingHeight, (gap - y) * .41);
    const lead = i === 0 ? 'M' + (width + 40) + ' 0 Q' + x + ' 0 ' + x + ' 94' : '';
    add(gap - spread, lead + ' Q' + (x + halfTurn * dir) + ' ' + ((y + gap) / 2) + ' ' + x + ' ' + (gap - spread));
    add(gap + spread, [
      'C', x, gap + h, x + bend * dir, gap - h, middle, gap + h * .28,
      'C', middle + 2 * w, gap + 1.6 * h, middle + 1.7 * w, gap - 1.6 * h, middle + .42 * w, gap - h * .32,
      'C', middle - w, gap + 1.1 * h, next - bend * dir, gap + h * .6, next - .55 * w, gap,
      'Q', next, gap - h * .23, next, gap + spread,
    ].join(' '), true);
    x = next;
  }
  const turn = Math.min(crossingHeight, (end - y) * .4);
  const bottom = end - Math.min(width * .05, 75);
  add(end - turn, ['L', x, bottom].join(' '));
  add(end + 30, ['C', x, end - 15, width * .34, bottom - 10, width * .6, end + 30].join(' '), true);
  return legs;
}

export function traceFlight(root: HTMLElement) {
  const route = root.querySelector<SVGPathElement>('.flight-route');
  const plane = root.querySelector<SVGGElement>('.flight-paper');
  const profile = root.querySelector<HTMLElement>('.studio-profile');
  const sections = [...root.querySelectorAll<HTMLElement>('.studio-purpose > section')];
  if (!route?.getTotalLength || !plane || !profile || !sections.length) return;
  let lengths: { from: number; to: number; start: number; distance: number; crossing: boolean }[] = [];
  let gutter = 0, total = 0;
  const measure = () => {
    const bounds = root.getBoundingClientRect();
    const origin = profile.getBoundingClientRect().top - bounds.top;
    const gaps = sections.map(s => s.getBoundingClientRect().top - bounds.top - origin);
    gutter = (bounds.width - profile.offsetWidth) / 2;
    const legs = flightLegs(bounds.width, gutter, gaps, bounds.height - origin);
    let line = '';
    total = 0;
    // Only recalculate arclengths on layout changes, never in the scroll loop.
    if (route.ownerSVGElement) {
      route.ownerSVGElement.style.top = origin + 'px';
      route.ownerSVGElement.style.height = bounds.height - origin + 'px';
    }
    lengths = legs.map(leg => {
      const start = total;
      line += leg.path;
      route.setAttribute('d', line);
      total = route.getTotalLength();
      return { ...leg, start, distance: total - start };
    });
  };
  const follow = (y: number) => {
    const leg = lengths.find(l => y <= l.to) ?? lengths.at(-1);
    if (!leg || !total) return;
    const f = Math.max(0, Math.min(1, (y - leg.from) / (leg.to - leg.from)));
    const d = leg.start + leg.distance * f;
    const point = route.getPointAtLength(d);
    const before = route.getPointAtLength(Math.max(0, d - 2));
    const angle = Math.atan2(point.y - before.y, point.x - before.x) * 180 / Math.PI;
    const scale = Math.min(.74, gutter / 76) + (leg.crossing ? .48 * Math.sin(f * Math.PI) : 0);
    plane.setAttribute('transform', 'translate(' + point.x + ' ' + point.y + ') rotate(' + angle + ') scale(' + scale + ')');
    route.ownerSVGElement?.style.setProperty('--travel', (d / total).toFixed(5));
  };
  return { measure, follow };
}
