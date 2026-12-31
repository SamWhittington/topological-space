/**
 * A flat torus in space: a square of side one whose opposite sides are glued, with all lengths kept, or nearly.
 * A small round torus is too short everywhere. Waves are laid over it, first along x, then along the lines
 * x + 2y and x - 2y, each so high that what is missing in its direction is made up. The more waves there are,
 * the nearer all lengths come to those of the square.
 */
export type Vec3 = readonly [number, number, number];
type Pair = readonly [number, number];
export type Surface = (x: number, y: number) => Vec3;

/** Of the round torus: from the axis to the middle of the tube, and the radius of the tube. */
export const [LARGE, SMALL] = [0.095, 0.04];
/** The waves: the line that they run along, and how many there are across the square. */
export const WAVES: readonly { line: Pair; count: number }[] = [
  { line: [1, 0], count: 10 },
  { line: [1, 2], count: 48 },
  { line: [1, -2], count: 600 },
];

const plus = (a: Vec3, b: Vec3, s = 1): Vec3 => [a[0] + s * b[0], a[1] + s * b[1], a[2] + s * b[2]];
const times = (a: Vec3, s: number): Vec3 => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const unit = (a: Vec3) => times(a, 1 / Math.sqrt(dot(a, a)));

export const round: Surface = (x, y) => {
  const [a, b] = [2 * Math.PI * x, 2 * Math.PI * y];
  const far = LARGE + SMALL * Math.cos(b);
  return [far * Math.cos(a), far * Math.sin(a), SMALL * Math.sin(b)];
};

/** Bessel's function of the order n, by its series: enough up to 2.4, where the first is zero. */
export function bessel(n: number, x: number): number {
  let term = (x / 2) ** n;
  for (let k = 2; k <= n; k++) term /= k;
  let sum = term;
  for (let k = 1; k < 9; k++) {
    term *= -(x * x) / 4 / (k * (k + n));
    sum += term;
  }
  return sum;
}
/** The angle up to which a wave swings that is 1 / share times as long as its base. */
export function swing(share: number): number {
  let x = 2 * Math.sqrt(Math.max(0, 1 - share));
  for (let i = 0; i < 5; i++) x += (bessel(0, x) - share) / Math.max(0.05, bessel(1, x));
  return Math.min(2.404, Math.max(0, x));
}

/** How the surface changes along x and y. */
export function slopes(f: Surface, x: number, y: number, h: number): [Vec3, Vec3] {
  return [
    times(plus(f(x + h, y), f(x - h, y), -1), 1 / (2 * h)),
    times(plus(f(x, y + h), f(x, y - h), -1), 1 / (2 * h)),
  ];
}

/** What is missing in each of the three directions, where the squares of lengths are e, f and g. */
export function missing(e: number, f: number, g: number): Vec3 {
  const [a, b, c] = [1 - e, -f, 1 - g];
  return [a - c / 4, c / 8 + b / 4, c / 8 - b / 4];
}

/** The surface with the waves of number i laid over it, to a share of their full height. */
export function waved(f: Surface, i: number, share: number): Surface {
  const { line, count } = WAVES[i];
  // Fine beside the waves that are there already.
  const h = 1 / (150 * (i ? WAVES[i - 1].count * 2 : 1));
  if (!share) return f;
  return (x, y) => {
    const [fx, fy] = slopes(f, x, y, h);
    const lack = missing(dot(fx, fx), dot(fx, fy), dot(fy, fy))[i];
    // Along the crests, and across them on the surface.
    const crest = plus(times(fx, line[1]), fy, -line[0]);
    const over = plus(fx, crest, -dot(fx, crest) / dot(crest, crest));
    const short = Math.sqrt(dot(over, over));
    const long = Math.sqrt(short * short + share * Math.max(0, lack));
    const angle = swing(short / long);
    const [along, up] = [times(over, 1 / short), unit(cross(fx, fy))];
    // The integrals of cos(angle cos u) less its mean, and of sin(angle cos u), as sums of waves.
    const u = 2 * Math.PI * count * (line[0] * x + line[1] * y);
    let [on, high] = [0, 0];
    for (const n of [1, 3, 5]) {
      const sign = n === 3 ? -1 : 1;
      high += (sign * 2 * bessel(n, angle) * Math.sin(n * u)) / n;
      on -= (sign * 2 * bessel(n + 1, angle) * Math.sin((n + 1) * u)) / (n + 1);
    }
    const size = long / (2 * Math.PI * count);
    return plus(plus(f(x, y), along, size * on), up, size * high);
  };
}

/** After so many steps, which need not be whole. */
export const folded = (steps: number): Surface =>
  WAVES.reduce((f, _, i) => waved(f, i, Math.min(1, Math.max(0, steps - i))), round);

/** By what factors lengths are off, in the worst direction, over many points: the mean and the largest. */
export function error(steps: number, samples = 240): { mean: number; most: number } {
  const f = folded(steps);
  const h = 1 / (150 * 2 * WAVES[Math.max(0, Math.ceil(steps) - 1)].count);
  let [sum, most] = [0, 0];
  for (let i = 1; i <= samples; i++) {
    const [fx, fy] = slopes(f, (i * 0.7548776662) % 1, (i * 0.5698402909) % 1, h);
    const [e, m, g] = [dot(fx, fx), dot(fx, fy), dot(fy, fy)];
    const [half, gap] = [(e + g) / 2, Math.hypot((e - g) / 2, m)];
    const off = Math.max(
      Math.abs(Math.sqrt(half + gap) - 1),
      Math.abs(Math.sqrt(Math.max(0, half - gap)) - 1),
    );
    sum += off / samples;
    most = Math.max(most, off);
  }
  return { mean: sum, most };
}
