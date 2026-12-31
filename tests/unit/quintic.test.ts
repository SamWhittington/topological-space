import { expect, it } from 'vitest';
import { genus, type Pair, patch } from '../../src/exhibits/quintic/model';

const times = ([a, b]: Pair, [c, d]: Pair): Pair => [a * c - b * d, a * d + b * c];
const power = (z: Pair, n: number): Pair => (n ? times(z, power(z, n - 1)) : [1, 0]);

it('every point solves the equation', () => {
  for (const n of [2, 3, 5, 7])
    for (let j = 0; j < n; j++)
      for (let k = 0; k < n; k++)
        for (const a of [0, 0.4, 1.1, Math.PI / 2])
          for (const b of [-1, -0.3, 0, 0.8]) {
            const [z, w] = patch(n, j, k, a, b).map((x) => power(x, n));
            expect(z[0] + w[0]).toBeCloseTo(1, 9);
            expect(z[1] + w[1]).toBeCloseTo(0, 9);
          }
});

it('its patches fit together, and close up to a surface of the genus given', () => {
  // Cut into n^2 patches, each a square: two of its sides go to infinity (b = -1, 1), where n points are
  // missing; the other two (a = 0 and a = pi/2) are joined in halves at b = 0 to the patches beside it.
  for (const n of [3, 5, 6]) {
    const key = (p: [Pair, Pair]) =>
      p
        .flat()
        .map((x) => Math.round(x * 1e3) + 0)
        .join();
    const corners = new Set<string>();
    const sides = new Map<string, number>();
    for (let j = 0; j < n; j++)
      for (let k = 0; k < n; k++)
        for (const a of [0, Math.PI / 2]) {
          corners.add(key(patch(n, j, k, a, 0)));
          for (const b of [-0.5, 0.5]) {
            const half = key(patch(n, j, k, a, b));
            sides.set(half, (sides.get(half) ?? 0) + 1);
          }
        }
    // Every half side belongs to exactly two patches.
    expect([...sides.values()].every((times) => times === 2)).toBe(true);
    // Euler's number of the surface without the points at infinity: corners - half sides + patches, where
    // half sides and patches are open towards infinity: 2 - 2 g - n.
    expect(corners.size - sides.size + n * n).toBe(2 - 2 * genus(n) - n);
  }
});
