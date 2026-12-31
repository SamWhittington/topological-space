import { float, vec4 } from 'three/tsl';
import { describe, expect, it } from 'vitest';
import {
  arc,
  entry,
  fromOrigin,
  fromPoint,
  gathered,
  nearest,
  vectors,
} from '../../src/engines/nodes';
import {
  add,
  apply,
  asn,
  type Curvature,
  distance,
  ORIGIN,
  rotation,
  multiply,
  scale,
  translation,
  unit,
  type Vec,
  cn,
  sn,
} from '../../src/maths/geometry';
import { evaluate } from './evaluate';

/** Poses here and there, and a point c to look at. */
const scenes = (k: Curvature) =>
  Array.from({ length: 24 }, (_, i) => {
    const axis = unit(0, [Math.sin(i), Math.cos(3 * i), Math.sin(5 * i + 1), 0]);
    const pose = multiply(translation(k, axis, 0.3 + 0.03 * i), rotation(unit(0, [1, i, 2, 0]), i));
    const c = apply(translation(k, unit(0, [Math.cos(7 * i), 1, Math.sin(i), 0]), 0.2), ORIGIN);
    return { p: apply(pose, ORIGIN), d: apply(pose, [0, 0, -1, 0]), c };
  });
const along = (k: Curvature, p: Vec, d: Vec, t: number) => add(scale(p, cn(k, t)), d, sn(k, t));

/** The least of a function that falls and then rises. */
function least(f: (t: number) => number, low: number, high: number) {
  for (let i = 0; i < 100; i++) {
    const [u, v] = [low + (high - low) / 3, high - (high - low) / 3];
    if (f(u) < f(v)) high = v;
    else low = u;
  }
  return low;
}

describe.each([
  [-1, false],
  [0, false],
  [1, false],
  [-1, true],
  [0, true],
  [1, true],
] as [Curvature, boolean][])('for curvature %d, by WebGL alone: %s', (k, forceWebGL) => {
  const all = scenes(k);
  const [ps, ds, cs] = (['p', 'd', 'c'] as const).map((key) => vectors(all.map((s) => s[key])));

  it('finds where a ray is nearest to a point, and how near', async () => {
    const found = await evaluate(all.length, forceWebGL, (i) => {
      const near = nearest(k, fromPoint(k, ps(i), ds(i), cs(i)));
      return vec4(arc(k, near.T), near.square, 0, 0);
    });
    all.forEach(({ p, d, c }, i) => {
      const f = (t: number) => distance(k, along(k, p, d, t), c);
      const t = least(f, -1.5, 1.5);
      expect(found[i][0]).toBeCloseTo(t, 2);
      expect(asn(k, Math.sqrt(Math.max(0, found[i][1])))).toBeCloseTo(f(t), 2);
    });
  });

  it('finds where a ray enters a ball', async () => {
    const found = await evaluate(all.length, forceWebGL, (i) => {
      const square = fromPoint(k, ps(i), ds(i), cs(i));
      return vec4(
        arc(k, entry(k, square, float(sn(k, 0.15) ** 2))),
        nearest(k, square).square,
        0,
        0,
      );
    });
    all.forEach(({ p, d, c }, i) => {
      if (found[i][1] > sn(k, 0.14) ** 2) return;
      expect(distance(k, along(k, p, d, found[i][0]), c)).toBeCloseTo(0.15, 3);
    });
  });

  it('gathers light in proportion to 1 / sine^2 along the way', async () => {
    const T = 0.4;
    const found = await evaluate(all.length, forceWebGL, (i) =>
      vec4(gathered(fromOrigin(ps(i), ds(i)), float(T)), 0, 0, 0),
    );
    const end = k > 0 ? Math.atan(T) : k < 0 ? Math.atanh(T) : T;
    all.forEach(({ p, d }, i) => {
      const n = 4000;
      let sum = 0;
      for (let j = 0; j < n; j++)
        sum += end / n / sn(k, distance(k, along(k, p, d, ((j + 0.5) / n) * end), ORIGIN)) ** 2;
      expect(found[i][0] / sum).toBeCloseTo(1, 2);
    });
  });
});
