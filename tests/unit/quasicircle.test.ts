import { describe, expect, it } from 'vitest';
import { compose, reverse } from '../../src/maths/complex';
import { generators, limit, ROUND, trace, type Triple } from '../../src/exhibits/quasicircle/model';

const TRACES = [ROUND, 2.6, 2.3, 2.05, 2];
const minus = (a: Triple, b: Triple) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]] as const;

/** How far the points lie from the plane through three of them. */
function bump(points: Triple[]): number {
  const [a, b, c] = [0, 1, 2].map((i) => points[Math.floor((i * points.length) / 3)]);
  const [u, v] = [minus(b, a), minus(c, a)];
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const size = Math.hypot(...n);
  return Math.max(
    ...points.map((p) => Math.abs(minus(p, a).reduce((s, x, i) => s + x * n[i], 0) / size)),
  );
}

describe('groups of the punctured torus', () => {
  it('have the traces asked for, and a parabolic commutator', () => {
    for (const t of TRACES) {
      const [a, b] = generators(t);
      const commutator = compose(compose(a, b), compose(reverse(a), reverse(b)));
      for (const [m, value] of [
        [a, t],
        [b, t],
        [commutator, -2],
      ] as const) {
        // A map is a matrix up to its sign, which a product of commutator form does not see.
        const [re, im] = trace(m);
        expect(Math.abs(re)).toBeCloseTo(Math.abs(value), 5);
        expect(im).toBeCloseTo(0, 5);
        if (value === -2) expect(re).toBeLessThan(0);
      }
    }
  });

  it('start with a round circle, which is bent more and more', () => {
    const bumps = TRACES.map((t) => bump(limit(generators(t), 0.05, 1).curve));
    expect(bumps[0]).toBeLessThan(1e-6);
    for (let i = 1; i < 4; i++) expect(bumps[i]).toBeGreaterThan(bumps[i - 1] + 0.02);
  });

  it('have limit sets without gaps, in order', () => {
    for (const t of TRACES) {
      const { curve } = limit(generators(t), 0.01, 1);
      const far = curve.map((p, i) => Math.hypot(...minus(p, curve[(i + 1) % curve.length])));
      expect(Math.max(...far)).toBeLessThan(0.012);
    }
  });

  it('end at the gasket of Apollonius, whose dimension is 1.3057', () => {
    // How the number of boxes that the curve meets grows as they get smaller.
    const dimension = (t: number) => {
      const { curve } = limit(generators(t), 0.003, 1, 1e6);
      const [few, many] = [10, 80].map(
        (n) => new Set(curve.map((p) => p.map((x) => Math.floor((x + 1.037) * n)).join())).size,
      );
      return Math.log(many / few) / Math.log(8);
    };
    expect(dimension(ROUND)).toBeCloseTo(1, 1);
    expect(Math.abs(dimension(2) - 1.3057)).toBeLessThan(0.05);
  });
});
