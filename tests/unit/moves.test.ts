import { describe, expect, it } from 'vitest';
import {
  CHANGES,
  type Drawing,
  DRAWINGS,
  moment,
  rope,
  type Triple,
  ways,
} from '../../src/exhibits/moves/model';

/** A polynomial in A and 1 / A: its factors by their powers. */
type Polynomial = Map<number, number>;
const tidy = (p: Polynomial) => [...p].filter(([, c]) => c).sort(([a], [b]) => a - b);
const times = (p: Polynomial, q: Polynomial): Polynomial => {
  const all: Polynomial = new Map();
  for (const [a, c] of p) for (const [b, d] of q) all.set(a + b, (all.get(a + b) ?? 0) + c * d);
  return all;
};
const mirrored = (p: Polynomial): Polynomial => new Map([...p].map(([a, c]) => [-a, c]));

/** Jones' polynomial of a drawing with some crossings changed, by Kauffman's sum over all ways to open them; t = A^-4. */
function jones(drawing: Drawing, changed: readonly number[]): Polynomial {
  const slopes = ways(drawing);
  const visits = drawing.crossings.length;
  const pairs = Array.from({ length: visits / 2 }, () => ({ over: 0, under: 0 }));
  drawing.crossings.forEach((name, j) => {
    const crossing = name < 0 ? -1 - name : name;
    pairs[crossing][name >= 0 !== changed.includes(crossing) ? 'over' : 'under'] = j;
  });
  // The rope comes to the visit j by the arc j, and leaves it by the next.
  const next = (j: number) => (j + 1) % visits;
  let writhe = 0;
  const openings = pairs.map(({ over: o, under: u }) => {
    const [a, b] = [slopes[2 * o + 1], slopes[2 * u + 1]];
    const right = a[0] * b[1] - a[1] * b[0] > 0;
    writhe += right ? 1 : -1;
    // Against the clock, from where the lower way comes in.
    const [i, j, k, l] = right ? [u, next(o), next(u), o] : [u, o, next(u), next(o)];
    return [
      [i, j, k, l],
      [i, l, j, k],
    ];
  });
  // How often each number of loops comes up with each power of A.
  const counts: Polynomial[] = [];
  const open = (crossing: number, root: number[], loops: number, power: number) => {
    if (crossing === openings.length) {
      const row = (counts[loops] ??= new Map());
      row.set(power, (row.get(power) ?? 0) + 1);
      return;
    }
    openings[crossing].forEach(([a, b, c, d], way) => {
      let [now, left] = [root, loops];
      for (const [x, y] of [
        [a, b],
        [c, d],
      ]) {
        const [from, to] = [now[x], now[y]];
        if (from === to) continue;
        now = now.map((z) => (z === from ? to : z));
        left--;
      }
      open(crossing + 1, now, left, power + (way ? -1 : 1));
    });
  };
  open(
    0,
    Array.from({ length: visits }, (_, i) => i),
    visits,
    0,
  );
  const loop: Polynomial = new Map([
    [2, -1],
    [-2, -1],
  ]);
  let weight: Polynomial = new Map([[0, 1]]);
  const sum: Polynomial = new Map();
  for (let loops = 1; loops < counts.length; loops++) {
    for (const [a, c] of times(counts[loops] ?? new Map(), weight))
      sum.set(a, (sum.get(a) ?? 0) + c);
    weight = times(weight, loop);
  }
  return times(sum, new Map([[-3 * writhe, writhe % 2 ? -1 : 1]]));
}

describe('five changes', () => {
  it('begins with the knot 7_1 and its mirror image, and ends with no knot', () => {
    // For 7_1 it is t^3 (1 - t^3 - t^8 + t^9) / (1 - t^2).
    const seven: Polynomial = new Map(
      [1, 0, 1, -1, 1, -1, 1, -1].map((c, i): [number, number] => [-4 * (3 + i), c]),
    );
    const both = tidy(times(seven, mirrored(seven)));
    expect(tidy(jones(DRAWINGS[0], []))).toEqual(both);
    expect(tidy(jones(DRAWINGS[2], DRAWINGS[2].change))).toEqual([[0, 1]]);
  });

  it('draws the same knot anew, and not its mirror image', () => {
    const [second, third] = [1, 2].map((i) => jones(DRAWINGS[i], []));
    expect(tidy(second)).toEqual(tidy(jones(DRAWINGS[0], DRAWINGS[0].change)));
    expect(tidy(third)).toEqual(tidy(jones(DRAWINGS[1], DRAWINGS[1].change)));
    // The one that is drawn last can be told from its mirror image.
    expect(tidy(third)).not.toEqual(tidy(mirrored(third)));
    // While every single change changes it.
    expect(tidy(jones(DRAWINGS[2], [9]))).not.toEqual([[0, 1]]);
  });

  it('takes five changes in all', () => {
    expect(CHANGES).toHaveLength(5);
    expect(moment(5).drawing).toBe(DRAWINGS.length);
    for (const time of [0, 1, 2, 3, 4, 5])
      expect(moment(time)).toMatchObject({ thick: 1, spark: 0 });
    expect(moment(0.2).changed(0)).toBeGreaterThan(0);
    expect(moment(1).changed(0)).toBe(1);
    expect(moment(1).changed(1)).toBe(0);
  });

  it('draws a rope that crosses itself where the drawing says, and nowhere else', () => {
    for (const drawing of DRAWINGS) {
      const path = rope(drawing, 10);
      const side = (p: Triple, q: Triple, r: Triple) =>
        (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
      const met = new Set<string>();
      path.forEach((a, i) => {
        const b = path[(i + 1) % path.length];
        path.slice(0, Math.max(0, i - 1)).forEach((c, j) => {
          const d = path[j + 1];
          if (j === 0 && i === path.length - 1) return;
          if (side(a, b, c) * side(a, b, d) > 0 || side(c, d, a) * side(c, d, b) > 0) return;
          // Which of the points of the drawing it is nearest to.
          met.add(
            [a, c]
              .map((p) =>
                p
                  .slice(0, 2)
                  .map((x) => x.toFixed(1))
                  .join(),
              )
              .sort()
              .join(' '),
          );
        });
      });
      const crossings = drawing.points.filter((_, i) => i % 2);
      const near = [...met].filter((key) => {
        const [x, y] = key.split(' ')[0].split(',').map(Number);
        return !crossings.some((c) => Math.hypot(c[0] - x, c[1] - y) < 0.12);
      });
      expect(near).toEqual([]);
      expect(new Set(drawing.crossings.map((c) => (c < 0 ? -1 - c : c))).size).toBe(
        crossings.length / 2,
      );
    }
  });
});
