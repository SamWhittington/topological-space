/**
 * The complement of the figure-eight knot, and what Dehn surgery makes of it: two ideal tetrahedra of
 * shapes z and w, glued as in SnapPy's m004. For the slope (p, q) the shapes solve
 *
 *     p u + q v = 2 pi i,
 *
 * where u and v are the logarithms of what the meridian and the longitude of the knot do. The slope may
 * be real: then the core of the surgery is a line with a cone angle, and at whole numbers without a common
 * factor space is closed and smooth.
 */
import { type Complex, log, ONE, over, plus, times } from './complex';

export interface Surgery {
  z: Complex;
  w: Complex;
  /** Of meridian and longitude: translation along the core, and turn about it. */
  u: Complex;
  v: Complex;
}

const SIXTY: Complex = [0.5, Math.sqrt(3) / 2];
const less = (z: Complex) => plus(ONE, z, -1);
const sum = (...terms: [number, Complex][]): Complex =>
  terms.reduce<Complex>((total, [n, x]) => plus(total, x, n), [0, 0]);

const holonomy = (z: Complex, w: Complex): { u: Complex; v: Complex } => ({
  u: sum([1, log(z)], [1, log(w)], [-1, log(less(w))], [-Math.PI, [0, 1]]),
  v: sum([4, log(w)], [-2, log(less(w))], [-2 * Math.PI, [0, 1]]),
});

/** One step of Newton's method towards p u + q v = 2 pi i turn, with the angles about the edges full. */
function step(z: Complex, w: Complex, p: number, q: number, turn: number): [Complex, Complex] {
  const { u, v } = holonomy(z, w);
  const around = sum([2, log(z)], [2, log(w)], [-1, log(less(z))], [-1, log(less(w))]);
  const e = plus(around, [0, -2 * Math.PI]);
  const f = plus(sum([p, u], [q, v]), [0, -2 * Math.PI * turn]);
  const slope = (x: Complex, a: number, b: number) =>
    sum([a, over(ONE, x)], [b, over(ONE, less(x))]);
  const [ez, ew] = [slope(z, 2, 1), slope(w, 2, 1)];
  const [fz, fw] = [slope(z, p, 0), slope(w, p + 4 * q, p + 2 * q)];
  const det = plus(times(ez, fw), times(ew, fz), -1);
  return [
    plus(z, over(plus(times(e, fw), times(f, ew), -1), det), -1),
    plus(w, over(plus(times(f, ez), times(e, fz), -1), det), -1),
  ];
}

/** The unfilled complement is the limit of slopes far out; so far it differs by less than anyone sees. */
export const COMPLETE = 1e4;

/** The structure for a slope, or null where the tetrahedra turn inside out before the cone angle is reached. */
export function surgery(p: number, q: number): Surgery | null {
  let [z, w] = [SIXTY, SIXTY];
  // The cone angle is opened little by little, more slowly for short slopes.
  const steps = Math.ceil(12 + 200 / Math.max(1, Math.hypot(p, 4 * q)));
  for (let i = 1; i <= steps; i++) {
    for (let j = 0; j < 8; j++) {
      const next = step(z, w, p, q, i / steps);
      const moved = Math.hypot(...plus(next[0], z, -1), ...plus(next[1], w, -1));
      [z, w] = next;
      if (moved < 1e-14) break;
    }
    if (!(z[1] > 1e-3 && w[1] > 1e-3)) return null;
  }
  return { z, w, ...holonomy(z, w) };
}

/** Lobachevsky's function: x - x log |2 x| and a power series, whose coefficients are values of zeta. */
function lobachevsky(angle: number): number {
  const x = angle - Math.PI * Math.round(angle / Math.PI);
  if (Math.abs(x) < 1e-15) return 0;
  let total = x - x * Math.log(Math.abs(2 * x));
  for (let n = 1; n < 40; n++)
    total += (x * (x / Math.PI) ** (2 * n) * zeta(2 * n)) / (n * (2 * n + 1));
  return total;
}
/** The first terms, and the rest by the formula of Euler and Maclaurin. */
function zeta(s: number): number {
  let total = 0;
  for (let n = 1; n < 20; n++) total += n ** -s;
  return total + 20 ** (1 - s) / (s - 1) + 20 ** -s / 2 + (s * 20 ** (-s - 1)) / 12;
}

/** The volume of the ideal tetrahedron of a shape: its angles are those of the triangle 0, 1, z. */
function tetrahedron(z: Complex): number {
  const angles = [log(z)[1], log(over(ONE, less(z)))[1]];
  return [...angles, Math.PI - angles[0] - angles[1]].reduce(
    (total, a) => total + lobachevsky(a),
    0,
  );
}
export const volume = ({ z, w }: Surgery) => tetrahedron(z) + tetrahedron(w);
