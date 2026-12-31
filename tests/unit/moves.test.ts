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

type Complex = [number, number];
const times = ([a, b]: Complex, [c, d]: Complex): Complex => [a * c - b * d, a * d + b * c];

/** The size of a determinant of complex numbers. */
function size(m: Complex[][]): number {
  const a = m.map((row) => row.map((x): Complex => [...x]));
  let found = 1;
  for (let i = 0; i < a.length; i++) {
    let best = i;
    for (let j = i; j < a.length; j++)
      if (Math.hypot(...a[j][i]) > Math.hypot(...a[best][i])) best = j;
    [a[i], a[best]] = [a[best], a[i]];
    const [x, y] = a[i][i];
    const square = x * x + y * y;
    found *= Math.sqrt(square);
    if (square < 1e-24) return 0;
    for (let j = i + 1; j < a.length; j++) {
      const f = times(a[j][i], [x / square, -y / square]);
      for (let k = i; k < a.length; k++) {
        const g = times(f, a[i][k]);
        a[j][k] = [a[j][k][0] - g[0], a[j][k][1] - g[1]];
      }
    }
  }
  return found;
}

/** The size of Alexander's polynomial at a point of the unit circle, where its ambiguity by powers of t is gone. */
function alexander(drawing: Drawing, changed: number[], angle: number): number {
  const t: Complex = [Math.cos(angle), Math.sin(angle)];
  const slopes = ways(drawing);
  const visits = drawing.crossings.map((name, j) => {
    const crossing = name < 0 ? -1 - name : name;
    return { crossing, over: name >= 0 !== changed.includes(crossing), way: slopes[2 * j + 1] };
  });
  const n = visits.length / 2;
  // Arcs run from one passage below to the next.
  let arc = 0;
  const rows = Array.from({ length: n }, () => ({
    over: -1,
    into: -1,
    out: -1,
    up: [0, 0],
    low: [0, 0],
  }));
  for (const { crossing, over, way } of visits) {
    if (over) Object.assign(rows[crossing], { over: arc, up: way });
    else {
      Object.assign(rows[crossing], { into: arc, out: (arc + 1) % n, low: way });
      arc = (arc + 1) % n;
    }
  }
  const matrix = rows.map(({ over, into, out, up, low }) => {
    const row = Array.from({ length: n }, (): Complex => [0, 0]);
    const add = (i: number, [x, y]: Complex) => (row[i] = [row[i][0] + x, row[i][1] + y]);
    const right = up[0] * low[1] - up[1] * low[0] > 0;
    add(over, [1 - t[0], -t[1]]);
    add(right ? into : out, t);
    add(right ? out : into, [-1, 0]);
    return row;
  });
  return size(matrix.slice(1).map((row) => row.slice(1)));
}

const ANGLES = [0.4, 1.1, 2, Math.PI];

describe('five changes', () => {
  it('begins with the square of the polynomial of 7_1, and ends with that of no knot', () => {
    // For 7_1 it is 1 - t + t^2 - ... + t^6 = (1 + t^7) / (1 + t); at -1 it is 7.
    const seven = (a: number) =>
      Math.abs(Math.PI - a) < 1e-9 ? 7 : Math.abs(Math.cos((7 * a) / 2) / Math.cos(a / 2));
    for (const a of ANGLES) {
      expect(alexander(DRAWINGS[0], [], a)).toBeCloseTo(seven(a) ** 2, 6);
      expect(alexander(DRAWINGS[2], [...DRAWINGS[2].change], a)).toBeCloseTo(1, 6);
    }
  });

  it('draws the same knot anew: its polynomial does not change', () => {
    for (const a of ANGLES)
      for (const i of [0, 1])
        expect(alexander(DRAWINGS[i], [...DRAWINGS[i].change], a)).toBeCloseTo(
          alexander(DRAWINGS[i + 1], [], a),
          6,
        );
    // While every single change changes it.
    expect(alexander(DRAWINGS[2], [9], Math.PI)).not.toBeCloseTo(1, 1);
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
