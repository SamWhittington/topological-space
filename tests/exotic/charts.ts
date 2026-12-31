import { abs, add, div, inv, mul, re, scale, sub } from './complex';
import type { C, C2 } from './complex';

/** The eight faces: V0..V3 and H0..H3. */
export type Face = `${'V' | 'H'}${0 | 1 | 2 | 3}`;
export const FACES: readonly Face[] = ['V0', 'V1', 'V2', 'V3', 'H0', 'H1', 'H2', 'H3'];
/** The three punctures of the pair of pants under a face. */
export type Puncture = 0 | 1 | 'inf';
export const PUNCTURES: readonly Puncture[] = [0, 1, 'inf'];

const ONE = re(1);
/** Radius of the cutoff around p2 = 1. */
const CUTOFF = 0.1;

/** Smooth step from 0 (x <= 0) to 1 (x >= 1). */
export function step(x: number): number {
  if (x <= 0 || x >= 1) return x <= 0 ? 0 : 1;
  const f = (y: number) => Math.exp(-1 / y);
  return f(x) / (f(x) + f(1 - x));
}
/** The cutoff beta: 1 up to 1, 0 from 2 on. */
export const beta = (s: number): number => 1 - step(s - 1);
const chi = (w: C): number => beta(abs(sub(w, ONE)) ** 2 / CUTOFF ** 2);

export const lambda = (w: C): C => div(scale(2, sub(w, ONE)), add(w, ONE));
export const tau0 = (f: C): C => div(scale(2, f), sub(re(2), f));
export const tauInf = (f: C): C => div(re(2), sub(scale(2, f), ONE));
export const lambdaInverse = (l: C): C => div(add(re(2), l), sub(re(2), l));
export const tau0Inverse = (t: C): C => div(scale(2, t), add(re(2), t));
export const tauInfInverse = (t: C): C => div(add(re(2), t), scale(2, t));

const delta = ([u, v]: C2): C2 => [u, div(v, sub(mul(add(ONE, u), v), ONE))];
const invert = ([u, v]: C2): C2 => [inv(u), mul(u, v)];
const negate = ([u, v]: C2): C2 => [scale(-1, u), div(v, sub(ONE, mul(u, v)))];
/** The symmetry of order four of U. */
export const sigma = (u: C2): C2 => delta(invert(negate(u)));

/** The basic vertical chart. */
function vertical([p1, p2]: C2): C2 {
  const e = scale(chi(p2), mul(p1, add(ONE, p2)));
  const top = scale(-2, sub(scale(2, sub(ONE, p2)), e));
  return [p1, div(top, mul(p1, add(scale(4, p2), e)))];
}
/** The coefficient a_c of the horizontal chart. */
function bend(w: C): C {
  const x = chi(w);
  const far = sub(re(1 - beta(16 / abs(w) ** 2)), scale(1 - beta(16 * abs(w) ** 2), w));
  return add(scale(1 - x, far), scale(x, sub(ONE, scale(2, w))));
}
/** The basic horizontal chart. */
function horizontal([p1, p2]: C2): C2 {
  const z = div(scale(4, mul(p2, p1)), sub(re(2), mul(p1, bend(p2))));
  return [mul(p2, sub(ONE, scale(chi(p2) / 2, z))), div(re(2), sub(re(2), z))];
}
/** The index 0..3 of a face. */
export const indexOf = (face: Face): number => Number(face[1]);
/** The face of the given kind whose index is taken modulo four. */
export const faceAt = (kind: string, j: number): Face => `${kind}${j % 4}` as Face;

/** The chart of a face: from (p1, p2) to a point of U. */
export function chart(face: Face, p: C2): C2 {
  let u = face[0] === 'V' ? vertical(p) : horizontal(p);
  for (let j = 0; j < indexOf(face); j++) u = sigma(u);
  return u;
}
/** A radius |p1| that lies well inside the tube of a face over p2. */
export function innerRadius(face: Face, p2: C): number {
  if (face[0] === 'H') return 1e-3 / Math.max(1, abs(p2));
  const x = chi(p2);
  return 1e-3 * Math.sqrt(x * abs(lambda(p2)) + (1 - x) * CUTOFF);
}

/** The puncture that p2 is close to. */
export function nearest(p2: C): Puncture {
  if (abs(p2) < 0.1) return 0;
  if (abs(p2) > 10) return 'inf';
  if (abs(sub(p2, ONE)) < 0.1) return 1;
  throw new Error('not near a puncture');
}
/** The coordinate that vanishes at a puncture and is monomial in the corner there. */
export function local(face: Face, at: Puncture, p2: C): C {
  if (at === 1) return lambda(p2);
  if (face[0] === 'V') return at === 0 ? tau0(p2) : tauInf(p2);
  return at === 0 ? p2 : inv(p2);
}
/** The point p2 with a given local coordinate. */
export function fromLocal(face: Face, at: Puncture, q: C): C {
  if (at === 1) return lambdaInverse(q);
  if (face[0] === 'V') return at === 0 ? tau0Inverse(q) : tauInfInverse(q);
  return at === 0 ? q : inv(q);
}
/** Corner families (i)-(iv): the same point of U in the tube of the other face of the corner. */
export function acrossCorner(face: Face, [p1, p2]: C2): { face: Face; p: C2 } {
  const at = nearest(p2);
  const j = indexOf(face);
  const minus = (z: C) => scale(-1, z);
  if (face[0] === 'H') {
    if (at === 0) return { face: faceAt('V', j + 2), p: [p2, tauInfInverse(p1)] };
    if (at === 1) {
      return { face: faceAt('H', j + 2), p: [minus(lambda(p2)), lambdaInverse(minus(p1))] };
    }
    return { face: faceAt('V', j + 3), p: [minus(inv(p2)), tau0Inverse(minus(mul(p1, p2)))] };
  }
  if (at === 0) return { face: faceAt('H', j + 1), p: [mul(p1, tau0(p2)), minus(inv(p1))] };
  if (at === 1) {
    return { face: faceAt('V', j + 2), p: [p1, lambdaInverse(div(mul(p1, p1), lambda(p2)))] };
  }
  return { face: faceAt('H', j + 2), p: [tauInf(p2), p1] };
}
