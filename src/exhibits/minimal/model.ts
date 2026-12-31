/**
 * Minimal surfaces after Weierstrass: X = Re(e^(i turn) F(w)), where F takes complex numbers to three
 * complex dimensions and F'.F' = 0. Turning changes neither lengths nor normals.
 */
import { type Complex, log, over, plus, times } from '../../maths/complex';
import { crystal, tile, tileNormal } from './schwarz';

export type Triple = readonly [number, number, number];
export type Curve = (w: Complex) => readonly [Complex, Complex, Complex];
/** A motion of space, by rows; the last number of a row is a shift. */
export type Motion = readonly (readonly [number, number, number, number])[];

export interface Family {
  /** How many steps the piece has in each direction, and the point w at s and t from 0 to 1. */
  steps: readonly [number, number];
  at(s: number, t: number): Complex;
  curve: Curve;
  normal(w: Complex): Triple;
  /** Where the copies of the piece go that make up the surface. */
  copies(turn: number): Motion[];
  /** Distance from the axis at which the ends are cut off. */
  reach: number;
  scale: number;
}

const scaled = ([re, im]: Complex, s: number): Complex => [re * s, im * s];
const byI = ([re, im]: Complex): Complex => [-im, re];

export function point(curve: Curve, w: Complex, turn: number): Triple {
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  const [x, y, z] = curve(w).map(([re, im]) => c * re - s * im);
  return [x, y, z];
}

/** The unit normal where the Gauss map has the value g. */
export function fromGauss([re, im]: Complex): Triple {
  const size = re * re + im * im;
  if (!Number.isFinite(size)) return [0, 0, 1];
  return [(2 * re) / (size + 1), (2 * im) / (size + 1), (size - 1) / (size + 1)];
}

const STILL: Motion = [
  [1, 0, 0, 0],
  [0, 1, 0, 0],
  [0, 0, 1, 0],
];

/** F = (cos w, sin w, -i w): a catenoid, and at a quarter turn a helicoid. */
const catenoid: Family = {
  steps: [160, 80],
  at: (s, t) => [(2 * s - 1) * Math.PI, (2 * t - 1) * 1.7],
  curve: ([u, v]) => [
    [Math.cos(u) * Math.cosh(v), -Math.sin(u) * Math.sinh(v)],
    [Math.sin(u) * Math.cosh(v), Math.cos(u) * Math.sinh(v)],
    [v, -u],
  ],
  normal: ([u, v]) => [Math.cos(u) / Math.cosh(v), Math.sin(u) / Math.cosh(v), -Math.tanh(v)],
  copies: () => [STILL],
  reach: Math.cosh(1.6),
  scale: 0.41,
};

/** Weierstrass's zeta for the periods 1 and i, and its derivatives: minus P, and minus P'. */
function zeta(w: Complex): [Complex, Complex, Complex] {
  const wave = (n: number): [Complex, Complex] => {
    const [a, b] = [2 * Math.PI * n * w[0], 2 * Math.PI * n * w[1]];
    return [
      [Math.sin(a) * Math.cosh(b), Math.cos(a) * Math.sinh(b)],
      [Math.cos(a) * Math.cosh(b), -Math.sin(a) * Math.sinh(b)],
    ];
  };
  const [sin, cos] = wave(0.5);
  const cot = over(cos, sin);
  const square = over([Math.PI ** 2, 0], times(sin, sin));
  let sum = plus(scaled(w, Math.PI), scaled(cot, Math.PI));
  let first = plus([Math.PI, 0], square, -1);
  let second = scaled(times(square, cot), 2 * Math.PI);
  for (let n = 1; n < 12; n++) {
    const weight = (4 * Math.PI) / (Math.exp(2 * Math.PI * n) - 1);
    const [s, c] = wave(n);
    sum = plus(sum, scaled(s, weight));
    first = plus(first, scaled(c, weight * 2 * Math.PI * n));
    second = plus(second, scaled(s, -weight * (2 * Math.PI * n) ** 2));
  }
  return [sum, first, second];
}

/** P at half a period. */
const E1 = -zeta([0.5, 0])[1][0];

/** Costa's surface by Gray's formulas: a torus with three points at infinity. Here is a quarter of it. */
const costa: Family = {
  steps: [110, 110],
  // Closer together towards the corners, where the ends are.
  at: (s, t) => [0.25 - 0.25 * Math.cos(Math.PI * s), 0.25 - 0.25 * Math.cos(Math.PI * t)],
  curve(w) {
    const [middle, slope] = zeta(w);
    const right = scaled(zeta(plus(w, [0.5, 0], -1))[0], Math.PI / (2 * E1));
    const above = scaled(zeta(plus(w, [0, 0.5], -1))[0], Math.PI / (2 * E1));
    const line = scaled(w, Math.PI);
    const start: Complex = [Math.PI ** 2 / (4 * E1), 0];
    const x = plus(plus(plus(line, middle, -1), start), plus(right, above, -1));
    const y = plus(byI(plus(plus(line, middle), plus(right, above, -1))), start, -1);
    const height = log(over(plus(slope, [E1, 0]), plus(slope, [E1, 0], -1)));
    return [scaled(x, 0.5), scaled(y, -0.5), scaled(height, Math.sqrt(2 * Math.PI) / 4)];
  },
  normal: (w) => fromGauss(over([-2 * Math.sqrt(2 * Math.PI) * E1, 0], zeta(w)[2])),
  copies: () => [
    STILL,
    [
      [0, -1, 0, 0],
      [1, 0, 0, 0],
      [0, 0, -1, 0],
    ],
    [
      [-1, 0, 0, 0],
      [0, -1, 0, 0],
      [0, 0, 1, 0],
    ],
    [
      [0, 1, 0, 0],
      [-1, 0, 0, 0],
      [0, 0, -1, 0],
    ],
  ],
  reach: 3,
  scale: 0.38,
};

/** Schwarz's surface P, and D at a quarter turn; the gyroid lies between. */
const schwarz: Family = {
  steps: [20, 20],
  // Closer together towards the edges, as the surface is flat at the corners and bends fast beside them.
  at: (s, t) => [-Math.cos(Math.PI * s), -Math.cos(Math.PI * t)],
  curve: tile,
  normal: tileNormal,
  copies: crystal,
  reach: Infinity,
  scale: 0.31,
};

export const FAMILIES = { catenoid, schwarz, costa };
export type FamilyId = keyof typeof FAMILIES;
