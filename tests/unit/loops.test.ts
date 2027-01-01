import { describe, expect, it } from 'vitest';
import {
  back,
  ends,
  generators,
  lengthOf,
  letters,
  loops,
  type Map2,
  sum,
  join,
  trace,
} from '../../src/exhibits/loops/model';
import { type Line, weave } from '../../src/exhibits/loops/weave';

const SHAPES: [length: number, twist: number][] = [
  [1.925, 0],
  [1.925, 0.7],
  [1.2, -0.5],
  [3, 1.1],
];
/** Once round the puncture. */
const round = (a: Map2, b: Map2) => join(join(a, b), join(back(a), back(b)));
const product = (word: number[], maps: Map2[]) => word.map((i) => maps[i]).reduce(join);

describe('loops on a torus with one puncture', () => {
  it('have the lengths asked for, round a puncture', () => {
    for (const [length, twist] of SHAPES) {
      const [a, b] = generators(length, twist);
      expect(lengthOf(a)).toBeCloseTo(length, 9);
      const [x, y, z] = [trace(a), trace(b), trace(join(a, b))];
      expect(x * x + y * y + z * z).toBeCloseTo(x * y * z, 8);
      // Round the puncture: a shift of the upper half plane, which has infinity as its only fixed point.
      const [p, q, r, s] = round(a, b);
      expect(p + s).toBeCloseTo(-2, 8);
      expect(r).toBeCloseTo(0, 8);
      expect(Math.abs(q / p)).toBeGreaterThan(0.1);
    }
  });

  it('add up to a half, whatever the shape of the torus', () => {
    const all = loops(60);
    for (const [length, twist] of SHAPES)
      expect(sum(all, letters(generators(length, twist)))).toBeCloseTo(0.5, 3);
    expect(sum(loops(3), letters(generators(3, 1.1)))).toBeLessThan(0.499);
  });

  it('are there once for every fraction', () => {
    const all = loops(9);
    const names = new Set(all.map(({ p, q }) => `${p}/${q}`));
    expect(names.size).toBe(all.length);
    let count = 2;
    for (let p = -9; p <= 9; p++)
      for (let q = 1; q <= 9; q++) {
        const common = (a: number, b: number): number => (b ? common(b, a % b) : Math.abs(a));
        if (p && Math.abs(p) + q <= 9 && common(p, q) === 1) count++;
      }
    expect(all).toHaveLength(count);
    for (const { p, q, word } of all) expect(word).toHaveLength(Math.abs(p) + Math.abs(q));
  });

  it('do not cross themselves', () => {
    for (const [length, twist] of SHAPES) {
      const maps = letters(generators(length, twist));
      for (const { word } of loops(7)) {
        // Lines over one loop: by turning its word about, and by going on through the neighbouring tiles.
        const whole = product(word, maps);
        const places: Map2[] = [];
        let now: Map2 = [1, 0, 0, 1];
        for (const letter of word) {
          places.push(now);
          for (const step of maps) places.push(join(step, now));
          now = join(back(maps[letter]), now);
        }
        const lines = places.map((g) => ends(join(join(g, whole), back(g))));
        for (const [a, b] of lines)
          for (const [c, d] of lines) {
            if (Math.min(Math.abs(a - c), Math.abs(a - d), Math.abs(b - c), Math.abs(b - d)) < 1e-6)
              continue;
            const inside = (x: number) => (x - a) * (x - b) < 0;
            expect(inside(c)).toBe(inside(d));
          }
      }
    }
  });

  it('keep out of the disks round the puncture, though they come as near as one likes', () => {
    for (const [length, twist] of SHAPES) {
      const [a, b] = generators(length, twist);
      const maps = letters([a, b]);
      const [p, q] = round(a, b);
      // Seen from the puncture, loops stay below a quarter of the shift that closes the surface round it.
      const highest = (most: number) =>
        Math.max(
          ...loops(most).flatMap(({ word }) =>
            word.map((_, i) => {
              const [x, y] = ends(product([...word.slice(i), ...word.slice(0, i)], maps));
              return Math.abs(x - y) / 2;
            }),
          ),
        ) / Math.abs(q / p / 4);
      expect(highest(20)).toBeLessThan(1 + 1e-9);
      expect(1 - highest(20)).toBeLessThan(1e-3);
      expect(1 - highest(20)).toBeLessThan(1 - highest(3));
    }
  });

  it('are the same lengths again after a full twist', () => {
    const lengths = (twist: number) =>
      loops(40)
        .map(({ word }) => lengthOf(product(word, letters(generators(1.6, twist)))))
        .sort((x, y) => x - y)
        .slice(0, 12);
    const [one, other] = [lengths(0.4), lengths(0.4 + 1.6)];
    one.forEach((l, i) => expect(l).toBeCloseTo(other[i], 7));
  });
});

describe('the weaving', () => {
  const all = loops(6);
  const { lines, disks } = weave(1.9, 0.6, all);
  const point = ({ from, to }: Line, t: number): [number, number] => {
    const [u, v] = [Math.exp(t), Math.exp(-t)];
    const k = [0, 1].map(
      (i) => (u * [Math.cos, Math.sin][i](to) + v * [Math.cos, Math.sin][i](from)) / (u + v),
    );
    const s = 1 + Math.sqrt(Math.max(0, 1 - k[0] ** 2 - k[1] ** 2));
    return [k[0] / s, k[1] / s];
  };

  it('keeps out of the disks that are drawn', () => {
    let nearest = Infinity;
    for (const { angle, radius } of disks.slice(0, 40)) {
      const [x, y] = [(1 - radius) * Math.cos(angle), (1 - radius) * Math.sin(angle)];
      for (const line of lines)
        for (let t = -4; t <= 4; t += 0.1) {
          const [a, b] = point(line, t);
          nearest = Math.min(nearest, Math.hypot(a - x, b - y) / radius);
        }
    }
    expect(nearest).toBeGreaterThan(1 - 1e-6);
  });

  it('leaves no line out but the smallest', () => {
    const near = (x: number, y: number) => Math.abs(Math.sin((x - y) / 2)) < 1e-3;
    for (const [length, turn] of [
      [0.8, 0.5],
      [1.9, -0.3],
      [3.4, 0.5],
    ]) {
      const [some, more] = [4, 6].map((depth) => weave(length, turn * length, all, depth).lines);
      const large = more.filter(({ from, to }) => Math.abs(Math.sin((from - to) / 2)) > 0.1);
      expect(large.length).toBeGreaterThan(200);
      const missing = large.filter(
        (l) => !some.some((m) => m.loop === l.loop && near(m.from, l.from) && near(m.to, l.to)),
      );
      expect(missing).toEqual([]);
    }
  });

  it('has the lights at their places for every copy alike', () => {
    // Two lines over one loop are images of one another, so their lights see the same neighbours.
    const apart = (p: number[], q: number[]) => {
      const gap = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2;
      return Math.acosh(
        1 + (2 * gap) / ((1 - p[0] ** 2 - p[1] ** 2) * (1 - q[0] ** 2 - q[1] ** 2)),
      );
    };
    const lights = lines.flatMap((line) =>
      [-2, -1, 0, 1, 2].map((n) => ({
        loop: line.loop,
        at: point(line, line.start + n * line.length),
      })),
    );
    const near = lights.filter(({ at }) => Math.hypot(...at) < 0.72);
    const nearest = new Map<number, number[]>();
    for (const one of near.filter(({ loop }) => loop === 0)) {
      const least = Math.min(
        ...lights.filter(({ loop }) => loop === 1).map((o) => apart(one.at, o.at)),
      );
      nearest.set(0, [...(nearest.get(0) ?? []), least]);
    }
    const found = nearest.get(0)!;
    expect(found.length).toBeGreaterThan(1);
    for (const x of found) expect(x).toBeCloseTo(found[0], 6);
  });
});
