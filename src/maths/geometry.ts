/**
 * The three spaces of constant curvature k, in one set of formulas. A point is (x, y, z, w) in R^4 on
 * the unit sphere (k = 1), the plane w = 1 (k = 0) or the hyperboloid w^2 - x^2 - y^2 - z^2 = 1
 * (k = -1). Geodesics are straight in the projection (x, y, z) / w, so a plane is a covector n, with
 * n . p < 0 on its inner side.
 */
export type Curvature = -1 | 0 | 1;
export type Vec = readonly [number, number, number, number];
/** Rows. */
export type Mat = readonly [Vec, Vec, Vec, Vec];

export const ORIGIN: Vec = [0, 0, 0, 1];
export const IDENTITY: Mat = [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], ORIGIN];

/** Cosine and sine of the geometry: cos and sin, 1 and t, or cosh and sinh. */
export const cn = (k: Curvature, t: number) => (k > 0 ? Math.cos(t) : k < 0 ? Math.cosh(t) : 1);
export const sn = (k: Curvature, t: number) => (k > 0 ? Math.sin(t) : k < 0 ? Math.sinh(t) : t);
export const asn = (k: Curvature, s: number) =>
  k > 0 ? Math.asin(Math.min(s, 1)) : k < 0 ? Math.asinh(s) : s;

/** A covector on a vector. */
export const dot = (n: Vec, p: Vec) => n[0] * p[0] + n[1] * p[1] + n[2] * p[2] + n[3] * p[3];
/** The metric on vectors, and as well on covectors. */
export const form = (k: Curvature, a: Vec, b: Vec) =>
  a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + k * a[3] * b[3];
/** a + s b */
export const add = (a: Vec, b: Vec, s = 1): Vec => [
  a[0] + s * b[0],
  a[1] + s * b[1],
  a[2] + s * b[2],
  a[3] + s * b[3],
];
export const scale = (a: Vec, s: number): Vec => [a[0] * s, a[1] * s, a[2] * s, a[3] * s];
export const unit = (k: Curvature, a: Vec) => scale(a, 1 / Math.sqrt(form(k, a, a)));

/** By the chord, which keeps short distances exact. */
export function distance(k: Curvature, a: Vec, b: Vec): number {
  const chord = add(a, b, -1);
  return 2 * asn(k, Math.sqrt(Math.max(0, form(k, chord, chord))) / 2);
}

const map = (f: (row: number) => Vec): Mat => [f(0), f(1), f(2), f(3)];
export const transpose = (a: Mat): Mat => map((i) => [a[0][i], a[1][i], a[2][i], a[3][i]]);
export const apply = (a: Mat, p: Vec): Vec => [
  dot(a[0], p),
  dot(a[1], p),
  dot(a[2], p),
  dot(a[3], p),
];
export const multiply = (a: Mat, b: Mat): Mat => {
  const columns = transpose(b);
  return map((i) => apply(columns, a[i]));
};

/** The inverse of an isometry. */
export function invert(k: Curvature, a: Mat): Mat {
  const t = transpose(a);
  return map((i) => {
    if (i === 3) return [k * t[3][0], k * t[3][1], k * t[3][2], k ? t[3][3] : 1];
    return [
      t[i][0],
      t[i][1],
      t[i][2],
      k ? k * t[i][3] : -dot(t[i], [t[3][0], t[3][1], t[3][2], 0]),
    ];
  });
}

/** Moves the origin by t along the unit vector v. */
export function translation(k: Curvature, v: Vec, t: number): Mat {
  const [c, s] = [cn(k, t), sn(k, t)];
  return map((i) => {
    if (i === 3) return [-k * s * v[0], -k * s * v[1], -k * s * v[2], c];
    const row = scale(v, (c - 1) * v[i]);
    return add([row[0], row[1], row[2], s * v[i]], IDENTITY[i]);
  });
}

/** Turns by an angle about the axis v through the origin. */
export function rotation(v: Vec, angle: number): Mat {
  const [c, s] = [Math.cos(angle), Math.sin(angle)];
  const [x, y, z] = v;
  const turn: Mat = [[c, -s * z, s * y, 0], [s * z, c, -s * x, 0], [-s * y, s * x, c, 0], ORIGIN];
  return map((i) => (i < 3 ? add(turn[i], [x, y, z, 0], (1 - c) * v[i]) : ORIGIN));
}

/** An isometry freed of the rounding that it has gathered: its columns made orthonormal again. */
export function straighten(k: Curvature, a: Mat): Mat {
  const [x, y, z, p] = transpose(a);
  const position = k ? scale(p, 1 / Math.sqrt(k * form(k, p, p))) : p;
  const axes: Vec[] = [];
  for (const axis of [x, y, z]) {
    let v = add(axis, position, -k * form(k, axis, position));
    for (const other of axes) v = add(v, other, -form(k, v, other));
    axes.push(unit(k, v));
  }
  return transpose([axes[0], axes[1], axes[2], position]);
}
