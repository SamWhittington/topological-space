import { describe, expect, it } from 'vitest';
import {
  apart,
  excess,
  joined,
  JUMP,
  reach,
  tube,
  waist,
  WIDEST,
} from '../../src/exhibits/entanglement/model';

describe('surfaces that measure entanglement', () => {
  it('jump at the distance that is known, and join nothing beyond another', () => {
    // Krtous and Zelnikov: the widest tube has sinh(waist) = 0.516334, the one that is as large as two sheets 0.95264.
    expect(reach(Math.asinh(0.516334))).toBeCloseTo(WIDEST, 5);
    expect(reach(Math.asinh(0.95264))).toBeCloseTo(JUMP, 5);
    expect(excess(Math.asinh(0.95264))).toBeCloseTo(0, 4);
    expect(Math.max(...[0.2, 0.4, 0.49, 0.51, 0.6, 1].map(reach))).toBeLessThan(WIDEST + 1e-5);
    expect(excess(waist(JUMP - 0.05)!)).toBeLessThan(0);
    expect(excess(waist(JUMP + 0.05)!)).toBeGreaterThan(0);
    expect(waist(1.01)).toBeNull();
  });

  it('have the least area: every small change makes them larger', () => {
    const area = (points: (readonly [number, number])[]) =>
      points.slice(1).reduce((sum, [rho, zeta], i) => {
        const [r, z] = [(rho + points[i][0]) / 2, zeta - points[i][1]];
        return sum + 2 * Math.PI * Math.sinh(r) * Math.hypot(rho - points[i][0], Math.cosh(r) * z);
      }, 0);
    const points = tube(waist(0.6)!, 2001).filter(([rho]) => rho < 2.5);
    const least = area(points);
    for (const wave of [1, 2, 3])
      for (const size of [0.03, -0.03]) {
        const bent = points.map(([rho, zeta], i): [number, number] => [
          rho + size * Math.sin((wave * Math.PI * i) / (points.length - 1)),
          zeta,
        ]);
        expect(area(bent)).toBeGreaterThan(least);
      }
  });

  it('jump for two intervals of a line where the cross-ratio is a half', () => {
    const ratio = (a: number, b: number, c: number, d: number) =>
      ((b - a) * (d - c)) / ((c - a) * (d - b));
    const d = 1 + 1 / (3 - 2 * Math.SQRT2);
    // a, b, c, d = 0, 1, c, c + 1 with c = sqrt 2.
    expect(ratio(0, 1, Math.SQRT2, Math.SQRT2 + 1)).toBeCloseTo(0.5, 12);
    expect(joined(0, 1, Math.SQRT2, Math.SQRT2 + 1)).toBeCloseTo(
      apart(0, 1, Math.SQRT2, Math.SQRT2 + 1),
      12,
    );
    expect(joined(0, 1, 1.2, 2.2)).toBeLessThan(apart(0, 1, 1.2, 2.2));
    expect(joined(0, 1, d, d + 1)).toBeGreaterThan(apart(0, 1, d, d + 1));
  });
});
