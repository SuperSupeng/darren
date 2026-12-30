// Footfalls marked on the paving stones in the master painting (1672 × 941).
// Distances between them shorten with perspective, especially at the bend.
const stones = [
  [1024, 860], [1034, 838], [1048, 817], [1051, 798], [1076, 780],
  [1097, 763], [1119, 747], [1140, 732], [1156, 718], [1166, 705],
  [1169, 693], [1167, 682], [1172, 672], [1185, 662], [1197, 653],
  [1211, 645], [1224, 639],
];

export function stone(step: number) {
  const u = Math.max(0, Math.min(stones.length - 1, step + 1));
  const i = Math.min(stones.length - 2, Math.floor(u));
  const [x, y] = stones[i], [nextX, nextY] = stones[i + 1];
  const depth = y + (nextY - y) * (u - i);
  return { x: x + (nextX - x) * (u - i), y: depth, scale: .21 + (depth - 610) / 274 };
}

// One boot stays planted in world coordinates until the other takes the load.
export function boot(step: number, side: number) {
  const i = Math.floor(step);
  const swing = side === (i % 2 ? -1 : 1);
  const f = step - i;
  const a = stone(swing ? i - 1 : i), b = stone(swing ? i + 1 : i);
  const t = f * f * (3 - 2 * f);
  const lift = swing ? Math.sin(f * Math.PI) : 0;
  return {
    x: a.x + (b.x - a.x) * t + side * 9 * (a.scale + (b.scale - a.scale) * t),
    y: a.y + (b.y - a.y) * t - lift * 12 * a.scale, lift,
  };
}

const trailLength = 11;
const entranceSteps = 2;

export function approach(seconds: number, travel: number) {
  const enter = (delay: number, duration: number) => {
    const t = Math.max(0, Math.min(1, (seconds - delay) / duration));
    return t * t * (3 - 2 * t);
  };
  const man = entranceSteps * enter(.5, 1.65) + travel * trailLength;
  const dog = 1.2 + 2.2 * enter(.18, 1.15) + trailLength * travel + 1.15 * Math.sin(travel * Math.PI * 2);
  return { man, dog };
}

// In a rear view the uphill hand is shorter in projection and partly hidden
// behind the jacket. The hand moving towards us is lower and slightly wider.
export function hikingPose(step: number, side: -1 | 1, strength = 1) {
  const phase = step * Math.PI;
  const footLead = -side * Math.cos(phase);
  const handLead = -footLead * strength;
  const passing = Math.sin(phase);
  return {
    footLead, handLead,
    load: -passing * 3.3,
    bob: 3.8 * Math.cos(phase) ** 2,
    hip: 2.7 * footLead,
    shoulder: -3.4 * handLead,
    sleeveAngle: -.225 + handLead * .163,
    elbowAngle: .13 + handLead * .18,
    reach: 24 - 7.8 * handLead,
  };
}

// A receding camera cancels queued steps. Land the raised boot on the next stone.
export function advanceTrail(current: number, target: number, dt: number) {
  if (target < current) target = Math.ceil(current);
  const budget = Math.max(0, dt) * 2.55;
  const gap = target - current;
  const delta = gap < .0001 ? gap : gap * (1 - Math.exp(-Math.max(0, dt) * 14));
  return current + Math.min(budget, delta);
}

// One visit to the visible hillside. The first sample may be on the way back
// from the footer, so only subsequent downhill scrolling requests more steps.
export function createHike() {
  let previous: number | undefined;
  let elapsed = 0, goal = 0, man = 0;
  return (input: number, dt: number) => {
    if (previous !== undefined && input !== previous) {
      goal = input > previous ? Math.round(input * trailLength) : 0;
    }
    previous = input;
    elapsed += dt;
    man = advanceTrail(man, approach(elapsed, 0).man + goal, dt);
    // Use a fixed origin. Subtracting the moving entrance pose would pull the
    // dog back down the trail if someone scrolls during the first two steps.
    const travel = Math.max(0, Math.min(1, (man - entranceSteps) / trailLength));
    return { man, dog: approach(elapsed, travel).dog };
  };
}
