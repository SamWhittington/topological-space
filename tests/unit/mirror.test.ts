import { describe, expect, it } from 'vitest';
import { arrival, honeycomb, thrown } from '../../src/exhibits/mirror/model';
import { form } from '../../src/maths/geometry';
import { directions } from '../reference';
import { IDENTITY } from '../../src/maths/geometry';

const ways = directions(IDENTITY, 40);
/** The point of the ball back in five dimensions, at time t. */
const lift = ([x, y, z]: number[], t: number) => {
  const r = x * x + y * y + z * z;
  const [s, w] = [2 / (1 - r), (1 + r) / (1 - r)];
  return [s * x, s * y, s * z, w * Math.cos(t), w * Math.sin(t)];
};
const product = (a: number[], b: number[]) =>
  a[0] * b[0] + a[1] * b[1] + a[2] * b[2] - a[3] * b[3] - a[4] * b[4];

describe('anti-de Sitter space', () => {
  it('lets what is thrown fall freely, on a plane through the middle of five dimensions', () => {
    for (const n of ways)
      for (const [rapidity, off] of [
        [0.3, 0],
        [1.2, 0.7],
        [2.5, -0.4],
      ]) {
        const [p, q, r] = [0.2, 0.9, 2.2].map((t) => lift(thrown(n, rapidity, off, t), t));
        // Three points of one plane: the determinant of their products is 0.
        const g = [p, q, r].map((a) => [p, q, r].map((b) => product(a, b)));
        const det =
          g[0][0] * (g[1][1] * g[2][2] - g[1][2] * g[2][1]) -
          g[0][1] * (g[1][0] * g[2][2] - g[1][2] * g[2][0]) +
          g[0][2] * (g[1][0] * g[2][1] - g[1][1] * g[2][0]);
        const size = Math.abs(g[0][1] * g[1][2] * g[0][2]);
        expect(Math.abs(det) / size).toBeLessThan(1e-6);
      }
  });

  it('brings together again at one point, after the time π, whatever is thrown from one', () => {
    for (const off of [0, 0.8, 1.4])
      for (const rapidity of [0.1, 1, 3])
        for (const n of ways) {
          const meets = thrown(n, rapidity, off, Math.PI);
          [-Math.tanh(off / 2), 0, 0].forEach((x, i) => expect(meets[i]).toBeCloseTo(x, 9));
          const back = thrown(n, rapidity, off, 2 * Math.PI);
          [Math.tanh(off / 2), 0, 0].forEach((x, i) => expect(back[i]).toBeCloseTo(x, 9));
        }
  });

  it('lets light reach the edge in finite time', () => {
    for (const off of [0, 0.8, 1.4])
      for (const n of ways) {
        const t = arrival(n, off);
        // The edge at n, as a light ray in five dimensions, is at right angles to where the light set out.
        const edge = [n[0], n[1], n[2], Math.cos(t), Math.sin(t)];
        expect(product(edge, [Math.sinh(off), 0, 0, Math.cosh(off), 0])).toBeCloseTo(0, 9);
        expect(t).toBeGreaterThan(0);
        expect(t).toBeLessThan(Math.PI);
      }
    // From the middle it takes a quarter of a turn, and something very fast does as light does.
    expect(arrival([0, 1, 0], 0)).toBeCloseTo(Math.PI / 2, 9);
    expect(Math.hypot(...thrown([0, 1, 0], 14, 0, Math.PI / 2))).toBeCloseTo(1, 5);
  });
});

describe('the honeycomb', () => {
  it('has edges that are all as long, and four right angles round each', () => {
    const edges = honeycomb(2.4);
    expect(edges.length).toBeGreaterThan(200);
    for (const { length, from, along, across } of edges) {
      expect(length).toBeCloseTo(edges[0].length, 7);
      const frame = [along, ...across];
      frame.forEach((v, i) =>
        frame.forEach((w, j) => expect(form(-1, v, w)).toBeCloseTo(i === j ? 1 : 0, 6)),
      );
      expect(form(-1, from, along)).toBeCloseTo(0, 6);
    }
    // Its hyperbolic cosine is the golden ratio.
    const golden = (1 + Math.sqrt(5)) / 2;
    expect(Math.cosh(edges[0].length)).toBeCloseTo(golden, 7);
  });
});
