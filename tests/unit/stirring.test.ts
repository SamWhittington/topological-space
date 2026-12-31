import { describe, expect, it } from 'vitest';
import {
  APART,
  carry,
  FORCED,
  GROWN,
  OUTER,
  type Point,
  ROD,
  rods,
  type Way,
} from '../../src/exhibits/stirring/model';

/** How many times as long a thread from the middle rod to the right one has become. */
function stretch(way: Way, halves: number): number {
  const at = (s: number) => carry(way, [ROD + s * (APART - 2 * ROD), 0], halves);
  /** The way from s to t, halved until it is nearly straight. */
  const length = (s: number, a: Point, t: number, b: Point, depth: number): number => {
    const middle = (s + t) / 2;
    const m = at(middle);
    const [whole, first, second] = [
      [a, b],
      [a, m],
      [m, b],
    ].map(([p, q]) => Math.hypot(p[0] - q[0], p[1] - q[1]));
    if (depth > 4 && (first + second < whole * 1.001 || first + second < 5e-4))
      return first + second;
    return length(s, a, middle, m, depth + 1) + length(middle, m, t, b, depth + 1);
  };
  return length(0, at(0), 1, at(1), 0) / (APART - 2 * ROD);
}

describe('stirring with three rods', () => {
  it('leaves the rods in their places, changed about', () => {
    for (const way of ['braid', 'pair'] as const)
      for (let halves = 0; halves < 9; halves++)
        expect(
          rods(way, halves)
            .map(([x, y]) => x + 10 * Math.abs(y))
            .sort((a, b) => a - b)
            .map((x, i) => Math.abs(x - (i - 1) * APART) < 1e-9),
        ).toEqual([true, true, true]);
  });

  it('keeps areas, and moves nothing at the wall of the bowl', () => {
    const h = 1e-5;
    for (const p of [
      [0.1, 0.2],
      [-0.4, 0.3],
      [0.3, -0.33],
    ] as const)
      for (const halves of [0.4, 1, 2.7]) {
        const at = (dx: number, dy: number) => carry('braid', [p[0] + dx, p[1] + dy], halves);
        const [a, b, c, d] = [at(h, 0), at(-h, 0), at(0, h), at(0, -h)];
        const area = (a[0] - b[0]) * (c[1] - d[1]) - (a[1] - b[1]) * (c[0] - d[0]);
        expect(area / (4 * h * h)).toBeCloseTo(1, 4);
      }
    const rim = APART / 2 + OUTER;
    expect(rim).toBeLessThan(1);
    expect(carry('braid', [rim * 0.8, rim * 0.61], 6)).toEqual([rim * 0.8, rim * 0.61]);
  });

  it('stretches a thread by at least (3 + sqrt 5) / 2 in every period, for a braid', () => {
    // The braid acts on the ways round the rods as the matrix (2 1; 1 1), whose larger eigenvalue this is.
    expect(FORCED ** 2 - 3 * FORCED + 1).toBeCloseTo(0, 12);
    const lengths = [2, 3, 4, 5, 6].map((periods) => stretch('braid', 2 * periods));
    lengths.slice(1).forEach((l, i) => {
      expect(l / lengths[i]).toBeGreaterThan(FORCED * 0.98);
    });
  });

  it('stretches it evenly, not by a factor, with two rods alone', () => {
    const lengths = [4, 8, 12, 16].map((periods) => stretch('pair', 2 * periods));
    const steps = lengths.slice(1).map((l, i) => l - lengths[i]);
    for (const step of steps) expect(step / steps[0]).toBeCloseTo(1, 1);
    expect(stretch('braid', 16)).toBeGreaterThan(100 * lengths[1]);
  });

  it('has the lengths that the page shows', () => {
    for (const way of ['braid', 'pair'] as const)
      GROWN[way].forEach((shown, halves) =>
        expect(Number(stretch(way, halves).toPrecision(2)), `${way} ${halves}`).toBe(shown),
      );
  });
});
