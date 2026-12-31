/**
 * Two round regions on the edge of hyperbolic space, and the surfaces of least area that they span. Distances
 * rho are from the line through the middles of both, and zeta runs along it; the regions begin at zeta = -Z and
 * Z. Spanned apart, they carry a flat sheet each. Joined, a tube of the waist rho0 obeys
 *
 *     sinh rho cosh^2 rho / sqrt(rho'^2 + cosh^2 rho) = sinh rho0 cosh rho0.
 */
export type Pair = readonly [number, number];

/** Gauss's rule with eight points on each of many pieces. */
const RULE = [
  [0.1834346424956498, 0.362683783378362],
  [0.525532409916329, 0.3137066458778873],
  [0.7966664774136267, 0.2223810344533745],
  [0.9602898564975363, 0.1012285362903763],
];
function integral(f: (x: number) => number, from: number, to: number): number {
  const [middle, half] = [(from + to) / 2, (to - from) / 2];
  return (
    RULE.reduce((sum, [x, w]) => sum + w * (f(middle + half * x) + f(middle - half * x)), 0) * half
  );
}

/** With rho = rho0 + t^2, so that nothing is infinite at the waist: d zeta / dt. */
function climb(waist: number, t: number): number {
  const [c, rho] = [Math.sinh(waist) * Math.cosh(waist), waist + t * t];
  const own = Math.sinh(rho) * Math.cosh(rho);
  return (2 * t * c) / (Math.cosh(rho) * Math.sqrt((own - c) * (own + c)));
}
/** As far as the tube is followed: from there on it is at the edge for all purposes. */
const FAR = 3.4;
const PIECES = 34;
const steps = Array.from({ length: PIECES }, (_, i) => [
  (FAR * i) / PIECES,
  (FAR * (i + 1)) / PIECES,
]);

/** How far apart the regions are that a tube of this waist joins. */
export const reach = (waist: number) =>
  2 * steps.reduce((sum, [a, b]) => sum + integral((t) => climb(waist, t), a, b), 0);

/** By how much the tube is larger than the two sheets together: both are infinite, and this is not. */
export function excess(waist: number): number {
  const c = Math.sinh(waist) * Math.cosh(waist);
  const more = (t: number) => {
    const rho = waist + t * t;
    const own = Math.sinh(rho) * Math.cosh(rho);
    const root = Math.sqrt((own - c) * (own + c));
    // own / root - 1, without a difference of nearly equal numbers.
    return (2 * t * Math.sinh(rho) * c * c) / (root * (own + root));
  };
  return (
    4 *
    Math.PI *
    (steps.reduce((sum, [a, b]) => sum + integral(more, a, b), 0) - (Math.cosh(waist) - 1))
  );
}

/** The largest distance that a tube can bridge, and the one at which it is as large as the two sheets. */
export const WIDEST = 1.00229;
export const JUMP = 0.876895;
/** The waist of the widest tube; thinner ones are saddles of the area, not least. */
const THINNEST = Math.asinh(0.516334);

/** The waist of the tube that joins two regions at a distance, or null where there is none. */
export function waist(distance: number): number | null {
  if (distance > WIDEST) return null;
  let [low, high] = [THINNEST, 8];
  for (let i = 0; i < 50; i++) {
    const middle = (low + high) / 2;
    if (reach(middle) > distance) low = middle;
    else high = middle;
  }
  return low;
}

/** Points (rho, zeta) of a tube, from one region to the other. */
export function tube(waist: number, count: number): Pair[] {
  const half: Pair[] = [[waist, 0]];
  const n = (count - 1) / 2;
  let zeta = 0;
  for (let i = 1; i <= n; i++) {
    const [a, b] = [(FAR * (i - 1)) / n, (FAR * i) / n];
    zeta += integral((t) => climb(waist, t), a, b);
    half.push([waist + b * b, zeta]);
  }
  return [
    ...half
      .slice(1)
      .map(([rho, z]): Pair => [rho, -z])
      .reverse(),
    ...half,
  ];
}

/** A point (rho, zeta) in the ball: its distance from the middle line, and its height along it. */
export function inBall([rho, zeta]: Pair): Pair {
  const w = 1 + Math.cosh(rho) * Math.cosh(zeta);
  return [Math.sinh(rho) / w, (Math.cosh(rho) * Math.sinh(zeta)) / w];
}

/** Lengths on a line, one dimension lower: the shortest curves over intervals, less what is infinite in all. */
export const apart = (a: number, b: number, c: number, d: number) =>
  2 * Math.log(b - a) + 2 * Math.log(d - c);
export const joined = (a: number, b: number, c: number, d: number) =>
  2 * Math.log(c - b) + 2 * Math.log(d - a);
