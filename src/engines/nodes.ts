/** Shader nodes with their types, and the geometry of constant curvature in terms of them. */
import {
  abs,
  atan,
  dot,
  float,
  log,
  mat4,
  max,
  pow,
  select,
  sqrt,
  uniformArray,
  vec4,
} from 'three/tsl';
import { Matrix4, type Node, Vector4 } from 'three/webgpu';
import type { Curvature, Mat, Vec } from '../maths/geometry';

export type Float = Node<'float'>;
export type Int = Node<'int'>;
export type Vec3 = Node<'vec3'>;
export type Vec4 = Node<'vec4'>;
export type Mat4 = Node<'mat4'>;

export const toMatrix = (m: Mat) => new Matrix4().set(...m[0], ...m[1], ...m[2], ...m[3]);

/** An array of the shader, by index. Vectors of three.js in it may be changed from frame to frame. */
export function vectors(list: (Vec | Vector4)[]): (i: Int) => Vec4 {
  const array = uniformArray(
    list.map((v) => (v instanceof Vector4 ? v : new Vector4(...v))),
    'vec4',
  );
  return (i) => vec4(array.element(i) as unknown as Vec4);
}
export function matrices(list: Matrix4[]): (i: Int) => Mat4 {
  const array = uniformArray(list, 'mat4');
  return (i) => mat4(array.element(i) as unknown as Mat4);
}

/** The metric on vectors, and as well on covectors. */
export const form = (k: Curvature, a: Vec4, b: Vec4): Float =>
  k ? dot(a.xyz, b.xyz).add(a.w.mul(b.w).mul(k)) : dot(a.xyz, b.xyz);

/** The vector at the point x that a covector stands for, of length one. */
export function gradient(k: Curvature, covector: Vec4, x: Vec4): Vec4 {
  const raised = vec4(covector.xyz, covector.w.mul(k));
  const v = raised.sub(x.mul(form(k, raised, x).mul(k)));
  return v.div(sqrt(form(k, v, v)));
}

/**
 * Along a geodesic the points are (p + T d) / sqrt(1 + k T^2), where T is the tangent of the geometry:
 * tan t, t or tanh t. This is that root, and `arc` is t.
 */
export const shrink = (k: Curvature, T: Float): Float =>
  k ? float(1).div(sqrt(T.mul(T).mul(k).add(1))) : float(1);
export const arc = (k: Curvature, T: Float): Float =>
  k > 0 ? atan(T) : k < 0 ? log(T.add(1).div(T.oneMinus())).mul(0.5) : T;

/** The squared sine of the distance to a point or line, along a ray: (a + 2 b T + d T^2) / (1 + k T^2). */
export interface Square {
  a: Float;
  b: Float;
  d: Float;
}

/** Whether the ray, taken as a whole line, comes within the sine s. */
export const reaches = (k: Curvature, { a, b, d }: Square, s: Float) =>
  b.mul(b).greaterThan(a.sub(s.mul(s)).mul(d.sub(s.mul(s).mul(k))));

/** The T at which the ray is nearest, and the square there. */
export function nearest(k: Curvature, { a, b, d }: Square): { T: Float; square: Float } {
  const slope = k ? d.sub(a.mul(k)) : d;
  const T = k
    ? b
        .mul(-2)
        .div(
          slope.add(
            sqrt(
              slope
                .mul(slope)
                .add(b.mul(b).mul(4 * k))
                .max(0),
            ),
          ),
        )
        .min(k < 0 ? 0.999999 : 1e9)
    : b.negate().div(slope);
  return { T, square: a.add(b.mul(T)) };
}

/** The T at which the ray enters what lies within the squared sine s. */
export function entry(k: Curvature, { a, b, d }: Square, s: Float): Float {
  const A = a.sub(s);
  const D = d.sub(s.mul(k));
  return b
    .negate()
    .sub(sqrt(b.mul(b).sub(A.mul(D)).max(0)))
    .div(D);
}

/** Roughly where the ray meets what lies within the sine s, or passes it within `wide`; negative where it does neither. */
export function approach(k: Curvature, { a, b, d }: Square, s: number, wide: Float): Float {
  const gap = (r: Float) => b.mul(b).sub(a.sub(r.mul(r)).mul(d.sub(r.mul(r).mul(k))));
  const inside = gap(float(s)).toVar();
  const T = b
    .add(sqrt(max(inside, 0)))
    .negate()
    .div(d.sub(k * s * s));
  return select(gap(wide).greaterThan(0), T, -1);
}

/** The integral of 1 / sine^2 of the distance along the ray, from p to T: it has one form in all three spaces. */
export function gathered({ a, b, d }: Square, T: Float): Float {
  // Straight at the middle of the square the root would be noise.
  const whole = a.mul(d).toVar();
  const h = sqrt(max(whole.sub(b.mul(b)), whole.mul(1e-5).add(1e-7))).toVar();
  return atan(h.mul(T), a.add(b.mul(T))).div(h);
}

/** The square for a point c. */
export function fromPoint(k: Curvature, p: Vec4, d: Vec4, c: Vec4): Square {
  if (!k) {
    const way = p.sub(c).xyz.toVar();
    return { a: dot(way, way), b: dot(way, d.xyz), d: float(1) };
  }
  const [q, s] = [form(k, p, c).toVar(), form(k, d, c).toVar()];
  return { a: q.mul(q).oneMinus().mul(k), b: q.mul(s).mul(-k), d: s.mul(s).mul(-k).add(1) };
}

/** The square for the origin of the frame in which the ray is given. */
export const fromOrigin = (p: Vec4, d: Vec4): Square => ({
  a: dot(p.xyz, p.xyz),
  b: dot(p.xyz, d.xyz),
  d: dot(d.xyz, d.xyz),
});

/**
 * How much light a surface throws back along its edge, for the cosine between its normal and the way to the eye. By
 * rounding that may pass 1, and a power of a negative number is whatever the graphics card makes of it.
 */
export const rimOf = (cosine: Float, power: number): Float =>
  pow(abs(cosine).oneMinus().max(0), power);
