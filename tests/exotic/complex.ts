/** Complex numbers as pairs [real part, imaginary part]. */
export type C = readonly [number, number];
/** A point of C^2. */
export type C2 = readonly [C, C];

export const re = (x: number): C => [x, 0];
export const add = (z: C, w: C): C => [z[0] + w[0], z[1] + w[1]];
export const sub = (z: C, w: C): C => [z[0] - w[0], z[1] - w[1]];
export const mul = (z: C, w: C): C => [z[0] * w[0] - z[1] * w[1], z[0] * w[1] + z[1] * w[0]];
export const scale = (x: number, z: C): C => [x * z[0], x * z[1]];
export const conj = (z: C): C => [z[0], -z[1]];
export const abs = (z: C): number => Math.hypot(z[0], z[1]);
export const arg = (z: C): number => Math.atan2(z[1], z[0]);
export const inv = (z: C): C => scale(1 / (z[0] * z[0] + z[1] * z[1]), conj(z));
export const div = (z: C, w: C): C => mul(z, inv(w));
/** The number with the given modulus and argument. */
export const polar = (r: number, t: number): C => [r * Math.cos(t), r * Math.sin(t)];
/** The same direction with another modulus. */
export const withAbs = (z: C, r: number): C => scale(r / abs(z), z);
/** Largest relative difference between the coordinates of two points. */
export const mismatch = (u: C2, v: C2): number =>
  Math.max(...[0, 1].map((i) => abs(sub(u[i]!, v[i]!)) / (abs(u[i]!) + abs(v[i]!))));
