/** Complex numbers, and the maps (a z + b) / (c z + d) of the sphere at infinity of hyperbolic space. */
import type { Vec } from './geometry';

export type Complex = readonly [number, number];
/** a, b, c, d */
export type Moebius = readonly [Complex, Complex, Complex, Complex];
/** A point of the sphere at infinity, as a ratio, so that infinity is [1, 0]. */
export type Ideal = readonly [Complex, Complex];

export const ONE: Complex = [1, 0];
export const ZERO: Complex = [0, 0];
export const plus = (a: Complex, b: Complex, s = 1): Complex => [a[0] + s * b[0], a[1] + s * b[1]];
export const times = (a: Complex, b: Complex): Complex => [
  a[0] * b[0] - a[1] * b[1],
  a[0] * b[1] + a[1] * b[0],
];
export const over = (a: Complex, b: Complex): Complex => {
  const size = b[0] * b[0] + b[1] * b[1];
  return [(a[0] * b[0] + a[1] * b[1]) / size, (a[1] * b[0] - a[0] * b[1]) / size];
};
/** The branch with an argument from -pi to pi. */
export const log = (a: Complex): Complex => [Math.log(Math.hypot(...a)), Math.atan2(a[1], a[0])];

export const compose = ([a, b, c, d]: Moebius, [e, f, g, h]: Moebius): Moebius => [
  plus(times(a, e), times(b, g)),
  plus(times(a, f), times(b, h)),
  plus(times(c, e), times(d, g)),
  plus(times(c, f), times(d, h)),
];
export const reverse = ([a, b, c, d]: Moebius): Moebius => [
  d,
  plus(ZERO, b, -1),
  plus(ZERO, c, -1),
  a,
];

/** The map that takes 0, infinity and 1 to three points. */
export function through([p, q]: Ideal, [r, s]: Ideal, [t, u]: Ideal): Moebius {
  const cross = (x: Complex, y: Complex, z: Complex, w: Complex) =>
    plus(times(x, w), times(y, z), -1);
  const m = over(cross(t, u, r, s), cross(p, q, r, s));
  const n = over(cross(p, q, t, u), cross(p, q, r, s));
  return [times(r, n), times(p, m), times(s, n), times(q, m)];
}

/** The light ray towards an ideal point, as a vector of the hyperboloid's space. */
export function ray([a, b]: Ideal): Vec {
  const [size, other] = [a[0] ** 2 + a[1] ** 2, b[0] ** 2 + b[1] ** 2];
  const [x, y] = times(a, [b[0], -b[1]]);
  const w = size + other;
  return [(2 * x) / w, (2 * y) / w, (size - other) / w, 1];
}
