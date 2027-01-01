/**
 * Two tori with the same lengths and the same mean curvature at matching points, that are not the same: a Bonnet
 * pair, after Bobenko, Hoffmann and Sageman-Furnas. From a torus f with plane curves of curvature they are
 *
 *     R^2 f(pi - 2 w + u, v) - e^2 f(pi - u, v) +- 2 e B(u, v)
 *
 * for any number e. Points are imaginary quaternions x i + y j + z k.
 */
import { type Complex, over, plus, times } from '../../maths/complex';
import { ratio, theta } from './theta';

export type Triple = [number, number, number];
type Quaternion = [number, number, number, number];

const product = (p: Quaternion, q: Quaternion): Quaternion => [
  p[0] * q[0] - p[1] * q[1] - p[2] * q[2] - p[3] * q[3],
  p[0] * q[1] + p[1] * q[0] + p[2] * q[3] - p[3] * q[2],
  p[0] * q[2] - p[1] * q[3] + p[2] * q[0] + p[3] * q[1],
  p[0] * q[3] + p[1] * q[2] - p[2] * q[1] + p[3] * q[0],
];
/** q^-1 x q for a unit quaternion q. */
export function turned(q: Quaternion, x: Triple): Triple {
  const [, a, b, c] = product(product([q[0], -q[1], -q[2], -q[3]], [0, ...x]), q);
  return [a, b, c];
}
/** A complex number times j, or times k. */
const timesJ = ([a, b]: Complex): Triple => [0, a, b];
const timesK = ([a, b]: Complex): Triple => [0, -b, a];
const scaled = ([a, b]: Complex, s: number): Complex => [a * s, b * s];

/** The angle at which the second theta function has a level tangent. */
export const LEVEL = (() => {
  let x = 0.39;
  for (let i = 0; i < 20; i++) x -= ratio(theta(2, [x, 0], 1), theta(2, [x, 0], 2));
  return x;
})();
const [first, second] = [theta(1, [0, 0], 1), theta(2, [LEVEL, 0])];
const double = theta(1, [2 * LEVEL, 0]);
export const RADIUS = 2 * ratio(times(second, second), times(first, double));
const BEND = ratio(theta(2, [LEVEL, 0], 2), second);

/** Which of the plane curves stands at v, and how fast it changes: the numbers are the paper's, for twofold symmetry. */
const [A, B, C] = [1.44531765156, 1.33527652772, 1.05005399924];
export const which = (v: number) =>
  C +
  (A * Math.sin(v)) / Math.PI -
  (A * Math.cos(v)) / Math.PI ** 2 -
  (B * Math.sin(2 * v)) / (2 * Math.PI) +
  (B * Math.cos(2 * v)) / (4 * Math.PI ** 2);
const change = (v: number) =>
  (A * Math.cos(v)) / Math.PI +
  (A * Math.sin(v)) / Math.PI ** 2 -
  (B * Math.cos(2 * v)) / Math.PI -
  (B * Math.sin(2 * v)) / (2 * Math.PI ** 2);

/** The plane curve number w at u, and its slope. */
function curve(u: number, w: number): Complex {
  const top = theta(1, [(u - 3 * LEVEL) / 2, w / 2]);
  const [re, im] = over(top, theta(1, [(u + LEVEL) / 2, w / 2]));
  return [RADIUS * im, -RADIUS * re];
}
function slope(u: number, w: number): Complex {
  const q = over(theta(2, [(u - LEVEL) / 2, w / 2]), theta(1, [(u + LEVEL) / 2, w / 2]));
  const [re, im] = times(q, q);
  return [im, -re];
}
/** The part of B that depends on u. */
function lift(u: number, w: number): number {
  const z: Complex = [(u - LEVEL) / 2, w / 2];
  const share = over(theta(2, z, 1), theta(2, z))[1];
  return RADIUS ** 2 * ratio(double, first) * ((BEND * w) / 2 - share);
}

interface Frame {
  turn: Quaternion;
  /** The part of B that depends on v alone. */
  base: Triple;
}
function change2(v: number, { turn }: Frame): { turn: Quaternion; base: Triple } {
  const w = which(v);
  const side = Math.sqrt(1 - change(v) ** 2);
  const iw: Complex = [0, w];
  const lean = over(theta(2, [LEVEL, -w]), theta(1, iw));
  // i theta1'(0) / (2 theta2(w)) is a real multiple of i.
  const rate = scaled([-lean[1], lean[0]], ratio(first, second) / 2);
  const about: Quaternion = [0, ...timesK(scaled(rate, side))];
  const share = over(theta(2, [0, w / 2], 1), theta(2, [0, w / 2]))[1];
  const one = scaled(
    over(theta(2, [-LEVEL, w]), theta(1, iw)),
    2 * ratio(second, first) * ((BEND * w) / 2 - share),
  );
  const q = over(theta(1, [-LEVEL, w / 2]), theta(2, [0, w / 2]));
  const [re, im] = times(q, q);
  const two = plus(one, [im, -re]);
  return { turn: product(about, turn), base: turned(turn, timesK(scaled(two, RADIUS * side))) };
}

/** The frames at so many steps through both halves of the torus, by the method of Runge and Kutta. */
export function frames(steps: number, fine = 12): Frame[] {
  const h = (4 * Math.PI) / (steps * fine);
  let now: Frame = { turn: [1, 0, 0, 0], base: [0, 0, 0] };
  const list = [now];
  const move = (f: Frame, d: ReturnType<typeof change2>, s: number): Frame => ({
    turn: f.turn.map((x, i) => x + s * d.turn[i]) as Quaternion,
    base: f.base.map((x, i) => x + s * d.base[i]) as Triple,
  });
  for (let i = 0; i < steps * fine; i++) {
    const v = i * h;
    const a = change2(v, now);
    const b = change2(v + h / 2, move(now, a, h / 2));
    const c = change2(v + h / 2, move(now, b, h / 2));
    const d = change2(v + h, move(now, c, h));
    const sum = (x: number[], y: number[], z: number[], w: number[]) =>
      x.map((_, j) => (x[j] + 2 * y[j] + 2 * z[j] + w[j]) / 6);
    now = move(
      now,
      {
        turn: sum(a.turn, b.turn, c.turn, d.turn) as Quaternion,
        base: sum(a.base, b.base, c.base, d.base) as Triple,
      },
      h,
    );
    const size = Math.hypot(...now.turn);
    now.turn = now.turn.map((x) => x / size) as Quaternion;
    if ((i + 1) % fine === 0) list.push(now);
  }
  return list;
}

export interface Parts {
  /** What the twins have in common, first without e and then with its square; and what parts them, with 2 e. */
  same: Triple;
  square: Triple;
  part: Triple;
  /** The torus f that they are made from, and its normal. */
  from: Triple;
  normal: Triple;
}
/** What lies in the plane of the curve at a point. It is the same in both halves of the torus. */
export function flat(u: number, v: number) {
  const w = which(v);
  const steep = slope(u, w);
  const size = Math.hypot(...steep);
  const [speed, along] = [change(v), timesK(scaled(steep, 1 / size))];
  const side = Math.sqrt(1 - speed ** 2);
  return {
    same: timesJ(scaled(curve(Math.PI - 2 * LEVEL + u, w), RADIUS ** 2)),
    square: timesJ(scaled(curve(Math.PI - u, w), -1)),
    part: [lift(u, w), 0, 0] as Triple,
    from: timesJ(curve(u, w)),
    normal: [speed, -side * along[1], -side * along[2]] as Triple,
  };
}
/** What the twins are made of at a point, by the frame there. */
export function raised(plane: ReturnType<typeof flat>, { turn, base }: Frame): Parts {
  const up = (p: Triple) => turned(turn, p);
  const [x, y, z] = up(plane.part);
  return {
    same: up(plane.same),
    square: up(plane.square),
    part: [x + base[0], y + base[1], z + base[2]],
    from: up(plane.from),
    normal: up(plane.normal),
  };
}

/** One twin or the other, for the number e: above zero the one, below it the other. */
export const twin = ({ same, square, part }: Parts, e: number) =>
  same.map((x, i) => x + e * e * square[i] + 2 * e * part[i]) as Triple;

/** Its normal: that of f, turned by the quaternion e + f. */
export function normalOf({ from, normal }: Parts, e: number): Triple {
  const size = Math.hypot(e, ...from);
  return turned([e / size, from[0] / size, from[1] / size, from[2] / size], normal);
}
