/** The copies of the octagon that fill the disc, as maps z -> (a z + b) / (conj(b) z + conj(a)). */
import type { Point } from './surface';

export type Copy = readonly [a: Point, b: Point];

const times = ([a, b]: Point, [c, d]: Point): Point => [a * c - b * d, a * d + b * c];
const plus = ([a, b]: Point, [c, d]: Point): Point => [a + c, b + d];
const bar = ([a, b]: Point): Point => [a, -b];

/** Those whose middle lies within `reach` of the middle of the disc, by the motions between neighbours. */
export function copies(steps: Point[], reach: number): Copy[] {
  const moves = steps.map((c): Copy => {
    const size = 1 / Math.sqrt(1 - c[0] ** 2 - c[1] ** 2);
    return [
      [size, 0],
      [c[0] * size, c[1] * size],
    ];
  });
  const all: Copy[] = [
    [
      [1, 0],
      [0, 0],
    ],
  ];
  const seen = new Set(['0,0']);
  for (const [a, b] of all)
    for (const [c, d] of moves) {
      const next: Copy = [plus(times(a, c), times(b, bar(d))), plus(times(a, d), times(b, bar(c)))];
      const [x, y] = times(next[1], next[0]).map(
        (v) => v / (next[0][0] ** 2 + next[0][1] ** 2),
      ) as unknown as Point;
      const key = `${Math.round(x * 1e4) + 0},${Math.round(y * 1e4) + 0}`;
      if (Math.hypot(x, y) > reach || seen.has(key)) continue;
      seen.add(key);
      all.push(next);
    }
  return all;
}
