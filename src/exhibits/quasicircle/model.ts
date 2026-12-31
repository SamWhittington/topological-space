/**
 * Groups of a torus with one puncture, made by two maps a and b of the sphere whose commutator has the trace
 * -2. With both traces 2 sqrt 2 the group is Fuchsian: its limit set is a round circle. As the traces fall to
 * 2 the circle is bent, until it touches itself everywhere: Apollonius's gasket.
 */
import {
  type Complex,
  compose,
  type Ideal,
  type Moebius,
  ONE,
  over,
  plus,
  reverse,
  through,
  times,
  ZERO,
} from '../../maths/complex';

export type Triple = readonly [number, number, number];

const real = (x: number): Complex => [x, 0];
export const trace = ([a, , , d]: Moebius) => plus(a, d);

function root([re, im]: Complex): Complex {
  const size = Math.hypot(re, im);
  return [Math.sqrt((size + re) / 2), (im < 0 ? -1 : 1) * Math.sqrt(Math.max(0, (size - re) / 2))];
}

const on = ([a, b, c, d]: Moebius, [p, q]: Ideal): Ideal => [
  plus(times(a, p), times(b, q)),
  plus(times(c, p), times(d, q)),
];

/** The fixed points of a map: of a parabolic one, twice the same. */
function fixed(m: Moebius): [Ideal, Ideal] {
  const [a, b, c, d] = m;
  const half = plus(a, d, -1);
  const square = root(plus(times(half, half), times(real(4), times(b, c))));
  return [
    [plus(half, square), times(real(2), c)],
    [plus(half, square, -1), times(real(2), c)],
  ];
}

/** The two generators for a trace that both have, after the recipe in Indra's Pearls. */
export function generators(asked: number): [Moebius, Moebius] {
  // At 2 itself the lines that a and b shift along have shrunk to points, and nothing is level.
  const t = Math.max(asked, 2 + 1e-6);
  const both = real(t);
  // x^2 - t^2 x + 2 t^2 = 0 for the trace of a b.
  const third = times(real(0.5), plus(real(t * t), root(real(t ** 4 - 8 * t * t))));
  const twist: Complex = [0, 1];
  const z = over(
    times(plus(third, real(-2)), both),
    plus(plus(times(both, third), real(-2 * t)), times([0, 2], third)),
  );
  const middle = plus(times(both, third), real(-2 * t));
  const a: Moebius = [
    real(t / 2),
    over(plus(middle, [0, 4]), times(plus(times(real(2), third), real(4)), z)),
    over(times(plus(middle, [0, -4]), z), plus(times(real(2), third), real(-4))),
    real(t / 2),
  ];
  const b: Moebius = [
    plus(real(t / 2), twist, -1),
    real(t / 2),
    real(t / 2),
    plus(real(t / 2), twist),
  ];
  return upright(a, b);
}

/** Moved so that the lines a and b shift along lie level, the one as high as the other is low. */
function upright(a: Moebius, b: Moebius): [Moebius, Moebius] {
  const [ab, ba] = [compose(a, b), compose(b, a)];
  const between: Moebius = [
    plus(ab[0], ba[0], -1),
    plus(ab[1], ba[1], -1),
    plus(ab[2], ba[2], -1),
    plus(ab[3], ba[3], -1),
  ];
  // Their common perpendicular goes from 0 to infinity.
  const [low, high] = fixed(between);
  const place = through(low, high, fixed(a)[0]);
  const back = reverse(place);
  const [a1, b1] = [a, b].map((m) => scaleOne(compose(compose(back, m), place)));
  const [p, q] = fixed(b1)[0];
  const far = over(p, q);
  // Now a goes through 1 and b through `far`: shared out alike, they lie at 1 / s and s.
  const s = Math.sqrt(Math.hypot(...far));
  const spread: Moebius = [real(1 / Math.sqrt(s)), ZERO, ZERO, real(Math.sqrt(s))];
  const undo = reverse(spread);
  return [compose(compose(spread, a1), undo), compose(compose(spread, b1), undo)];
}

/** The same map with determinant one. */
function scaleOne(m: Moebius): Moebius {
  const size = root(plus(times(m[0], m[3]), times(m[1], m[2]), -1));
  const [a, b, c, d] = m.map((x) => over(x, size));
  return [a, b, c, d];
}

/** A point of the unit sphere. */
export function onSphere([a, b]: Ideal): Triple {
  const [size, other] = [a[0] ** 2 + a[1] ** 2, b[0] ** 2 + b[1] ** 2];
  const [x, y] = times(a, [b[0], -b[1]]);
  const w = size + other;
  return [(2 * x) / w, (2 * y) / w, (size - other) / w];
}
const apart = (p: Triple, q: Triple) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);

export interface Limit {
  /** Points of the limit set, in their order along it. */
  curve: Triple[];
  /** Ideal triangles that make up a folded sheet with the limit set as its rim, and how deep in the tree. */
  sheet: { corners: [Triple, Triple, Triple]; depth: number }[];
}

/** How deep the tree of words may be searched: near the end of the dial the powers of a and b get on slowly. */
const DEEP = 600;

/** The limit set, up to gaps of `fine`, and the triangles larger than `coarse`. */
export function limit(
  [a, b]: [Moebius, Moebius],
  fine: number,
  coarse: number,
  most = 60000,
): Limit {
  // In their order round the root of the tree.
  const letters = [a, b, reverse(a), reverse(b)];
  const at = (i: number) => letters[(i + 4) % 4];
  /** Between the words that begin with a letter and those that begin with the next. */
  const cusps = letters.map(
    (g, i) => fixed(compose(compose(g, at(i + 1)), compose(at(i + 2), at(i + 3))))[0],
  );
  /** Where the powers of each letter lead: the fixed point with the larger factor. */
  const tips = letters.map((g) => {
    const factor = ([p, q]: Ideal) => Math.hypot(...over(plus(times(g[2], p), times(g[3], q)), q));
    const [one, other] = fixed(g);
    return factor(one) > factor(other) ? one : other;
  });
  const curve: Triple[] = [];
  const sheet: Limit['sheet'] = [];

  function fold(word: Moebius, depth: number): Triple[] {
    const four = cusps.map((c) => onSphere(on(word, c)));
    if (Math.max(apart(four[0], four[2]), apart(four[1], four[3])) > coarse)
      sheet.push(
        { corners: [four[0], four[1], four[2]], depth },
        { corners: [four[2], four[3], four[0]], depth },
      );
    return four;
  }
  function search(word: Moebius, last: number, depth: number): void {
    const four = fold(word, depth);
    // The arc of this word runs from the cusp after the way back to the one before it.
    const [p, q, r, s] = [2, 3, 4, 5].map((i) => four[(last + i) % 4]);
    // On the way to the tip the steps get short long before it is reached.
    const tip = onSphere(on(word, tips[last]));
    const wide = Math.max(...[p, q, r, s].map((x) => apart(x, tip)), apart(p, s));
    if (wide < fine || depth > DEEP || curve.length > most) {
      curve.push(s);
      return;
    }
    for (const next of [last + 3, last + 4, last + 5])
      search(compose(word, letters[next % 4]), next % 4, depth + 1);
  }
  fold([ONE, ZERO, ZERO, ONE], 0);
  for (let i = 0; i < 4; i++) search(letters[i], i, 1);
  return { curve, sheet };
}

export const ROUND = 2 * Math.SQRT2;
