import { describe, expect, it } from 'vitest';
import {
  bessel,
  error,
  folded,
  missing,
  swing,
  type Vec3,
} from '../../src/exhibits/corrugated/model';

describe('the corrugated torus', () => {
  it('has all loops of the square at nearly their right length, though the round torus is far too short', () => {
    const length = (steps: number, a: number, b: number, n: number) => {
      const f = folded(steps);
      let sum = 0;
      let last = f(0.13, 0.27);
      for (let i = 1; i <= n; i++) {
        const next = f(0.13 + (a * i) / n, 0.27 + (b * i) / n);
        sum += Math.hypot(next[0] - last[0], next[1] - last[1], next[2] - last[2]);
        last = next;
      }
      return sum / Math.hypot(a, b);
    };
    for (const [a, b] of [
      [1, 0],
      [0, 1],
      [1, 1],
    ]) {
      expect(length(0, a, b, 400)).toBeLessThan(0.6);
      expect(Math.abs(length(3, a, b, 30000) - 1)).toBeLessThan(0.006);
    }
  });

  it('comes nearer to flat as waves are laid over waves', () => {
    const off = [0, 2, 2.5, 3].map((steps) => error(steps).mean);
    for (let i = 1; i < off.length; i++) expect(off[i]).toBeLessThan(0.7 * off[i - 1]);
    expect(off[3]).toBeCloseTo(0.07, 2);
    expect(error(3).most).toBeGreaterThan(0.2);
    expect(error(3).most).toBeLessThan(0.3);
  });

  it('closes up: opposite sides of the square are one line', () => {
    const same = (p: Vec3, q: Vec3) => p.forEach((x, i) => expect(x).toBeCloseTo(q[i], 9));
    for (const steps of [1, 2, 3]) {
      const f = folded(steps);
      same(f(0.31, 0.2), f(1.31, 0.2));
      same(f(0.31, 0.2), f(0.31, 1.2));
    }
  });

  it('rests on right parts', () => {
    // Bessel's functions, and that the three directions make up any lack.
    expect(bessel(0, 2.4048255577)).toBeCloseTo(0, 8);
    expect(bessel(1, 1)).toBeCloseTo(0.4400505857, 9);
    expect(bessel(4, 2)).toBeCloseTo(0.0339957198, 9);
    for (const share of [1, 0.9, 0.5, 0.2]) expect(bessel(0, swing(share))).toBeCloseTo(share, 7);
    const [e, f, g] = [0.7, 0.05, 0.1];
    const [p, q, r] = missing(e, f, g);
    expect(e + p + q + r).toBeCloseTo(1, 12);
    expect(f + 2 * q - 2 * r).toBeCloseTo(0, 12);
    expect(g + 4 * q + 4 * r).toBeCloseTo(1, 12);
  });
});
