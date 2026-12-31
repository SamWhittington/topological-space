/**
 * The surfaces P and D of Schwarz and Schoen's gyroid. One tile, whose normals fill a side of a cube, makes
 * up all three: its neighbours are its half turns about the normals at the middles of its edges.
 */
import { type Complex, over, plus, times } from '../../maths/complex';
import type { Motion, Triple } from './model';

/** The angle from P at which the gyroid lies; from D it is 38.0147740 degrees, after Schoen. */
export const GYROID = ((90 - 38.014774) * Math.PI) / 180;

const STEPS = 14;
/** Gauss's three points in a step, and their weights. */
const POINTS = [-1, 0, 1].map((i) => [(1 + i * Math.sqrt(0.6)) / 2, i ? 5 / 18 : 4 / 9]);

/** The Gauss map at the point (a, b) of a side of the cube, from -1 to 1. */
function gauss([a, b]: Complex): Complex {
  const size = 1 + Math.sqrt(1 + a * a + b * b);
  return [a / size, b / size];
}

export function tileNormal(at: Complex): Triple {
  const size = Math.sqrt(1 + at[0] ** 2 + at[1] ** 2);
  return [at[0] / size, at[1] / size, -1 / size];
}

/** A root on the main branch. */
function root([re, im]: Complex): Complex {
  const size = Math.hypot(re, im);
  return [Math.sqrt((size + re) / 2), Math.sign(im || 1) * Math.sqrt(Math.max(0, (size - re) / 2))];
}

/** The integral of (1 - w^2, i (1 + w^2), 2 w) / sqrt(1 + 14 w^4 + w^8) from the middle of the tile. */
export function tile(place: Complex): [Complex, Complex, Complex] {
  const end = gauss(place);
  const sums: [Complex, Complex, Complex] = [
    [0, 0],
    [0, 0],
    [0, 0],
  ];
  for (let i = 0; i < STEPS * 3; i++) {
    const [at, weight] = POINTS[i % 3];
    // The step grows small towards the end as the root vanishes at the corners.
    const left = 1 - (Math.floor(i / 3) + at) / STEPS;
    const w: Complex = [end[0] * (1 - left ** 2), end[1] * (1 - left ** 2)];
    const step: Complex = [
      (end[0] * 2 * left * weight) / STEPS,
      (end[1] * 2 * left * weight) / STEPS,
    ];
    const square = times(w, w);
    const fourth = times(square, square);
    const under = plus([1 + 14 * fourth[0], 14 * fourth[1]], times(fourth, fourth));
    const part = over(step, root(under));
    const up = plus([1, 0], square);
    [plus([1, 0], square, -1), [-up[1], up[0]] as Complex, [2 * w[0], 2 * w[1]] as Complex].forEach(
      (f, j) => {
        sums[j] = plus(sums[j], times(f, part));
      },
    );
  }
  return sums;
}

const still: Motion = [
  [1, 0, 0, 0],
  [0, 1, 0, 0],
  [0, 0, 1, 0],
];
export const after = (a: Motion, b: Motion): Motion =>
  a.map((row) => {
    const [x, y, z, shift] = [0, 1, 2, 3].map((j) =>
      b.reduce((sum, r, i) => sum + row[i] * r[j], 0),
    );
    return [x, y, z, shift + row[3]] as const;
  });

const MIDDLES: Complex[] = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
];
const EDGES = MIDDLES.map((at) => ({ centre: tile(at), axis: tileNormal(at) }));

/** The half turns that take a tile to its four neighbours: 2 n n^T - 1, about a line through the edge. */
export function halfTurns(turn: number): Motion[] {
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  return EDGES.map(({ centre, axis }) => {
    const at = centre.map(([re, im]) => c * re - s * im);
    const along = axis.reduce((sum, n, i) => sum + n * at[i], 0);
    return axis.map((n, i) => {
      const [x, y, z] = axis.map((m, j) => 2 * n * m - (i === j ? 1 : 0));
      return [x, y, z, 2 * (at[i] - n * along)] as const;
    });
  });
}

const ANGLES = [0, GYROID, Math.PI / 2];
export const TILES = 240;

/**
 * Which tiles are shown: for each, the one it grows from and across which edge. No two of them coincide in
 * any of the three surfaces, and each is added as near as may be to the middle of all three.
 */
const GROWTH: (readonly [from: number, edge: number])[] = (() => {
  const turns = ANGLES.map(halfTurns);
  const placed = [ANGLES.map(() => still)];
  const grown: [number, number][] = [];
  const middle = (m: Motion) => m.map((row) => row[3]);
  const apart = (a: Motion, b: Motion) => Math.hypot(...middle(a).map((x, i) => x - b[i][3]));
  const waiting: { far: number; from: number; edge: number; motions: Motion[] }[] = [];
  const grow = (from: number) =>
    MIDDLES.forEach((_, edge) => {
      const motions = placed[from].map((m, i) => after(m, turns[i][edge]));
      waiting.push({
        far: Math.max(...motions.map((m) => Math.hypot(...middle(m)))),
        from,
        edge,
        motions,
      });
    });
  grow(0);
  while (placed.length < TILES) {
    const next = waiting.reduce((best, w, i) => (w.far < waiting[best].far - 1e-9 ? i : best), 0);
    const [{ from, edge, motions }] = waiting.splice(next, 1);
    if (placed.some((other) => other.some((m, i) => apart(m, motions[i]) < 1e-3))) continue;
    placed.push(motions);
    grown.push([from, edge]);
    grow(placed.length - 1);
  }
  return grown;
})();

export function crystal(turn: number): Motion[] {
  const turns = halfTurns(turn);
  const placed = [still];
  for (const [from, edge] of GROWTH) placed.push(after(placed[from], turns[edge]));
  return placed;
}
