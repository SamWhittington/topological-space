import { describe, expect, it } from 'vitest';
import {
  flat,
  frames,
  LEVEL,
  normalOf,
  raised,
  type Triple,
  twin,
  which,
} from '../../src/exhibits/twins/model';

const STEPS = 4096;
const all = frames(STEPS, 2);
const at = (u: number, step: number) => raised(flat(u, (step * 4 * Math.PI) / STEPS), all[step]);
const minus = (a: Triple, b: Triple): Triple => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: Triple, b: Triple) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Triple, b: Triple): Triple => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

/** The first form, the mean curvature and the normal of a twin, by differences. */
function forms(e: number, u: number, step: number) {
  const h = (4 * Math.PI) / STEPS;
  const f = (i: number, j: number) => twin(at(u + i * h, step + j), e);
  const middle = f(0, 0);
  const [fu, fv] = [
    [f(1, 0), f(-1, 0)],
    [f(0, 1), f(0, -1)],
  ].map(([a, b]) => minus(a, b).map((x) => x / (2 * h)) as Triple);
  const second = (a: Triple, b: Triple) =>
    a.map((x, i) => (x + b[i] - 2 * middle[i]) / (h * h)) as Triple;
  const n = cross(fu, fv);
  const size = Math.hypot(...n);
  const normal = n.map((x) => x / size) as Triple;
  const [E, F, G] = [dot(fu, fu), dot(fu, fv), dot(fv, fv)];
  const [L, N] = [second(f(1, 0), f(-1, 0)), second(f(0, 1), f(0, -1))].map((x) => dot(x, normal));
  return { E, F, G, mean: (L + N) / (E + G), normal };
}

describe('Bonnet’s twins', () => {
  it('close up, both of them', () => {
    expect(LEVEL).toBeCloseTo(0.3890180475, 8);
    for (const u of [0.3, 2, 4.4])
      for (const e of [0.4, -0.4, 1.2]) {
        const [a, b] = [twin(at(u, 0), e), twin(at(u, STEPS), e)];
        // The paper gives twelve digits of its numbers.
        a.forEach((x, i) => expect(x).toBeCloseTo(b[i], 4));
        const c = twin(at(u + 2 * Math.PI, 0), e);
        a.forEach((x, i) => expect(x).toBeCloseTo(c[i], 9));
      }
    // The plane curves stay among those that are smooth.
    for (let v = 0; v < 6.3; v += 0.05) {
      expect(which(v)).toBeGreaterThan(0.05);
      expect(which(v)).toBeLessThan(2 * Math.PI * 0.32 - 0.05);
    }
  });

  it('have the same lengths and the same mean curvature at every pair of points', () => {
    for (const e of [0.3, 0.8, 1.3])
      for (const u of [0.2, 1.1, 2.6, 4, 5.5])
        for (const step of [150, 900, 1700, 2600, 3900]) {
          const [one, other] = [forms(e, u, step), forms(-e, u, step)];
          for (const k of ['E', 'G'] as const) expect(one[k] / other[k]).toBeCloseTo(1, 4);
          expect(one.F / one.E).toBeCloseTo(0, 3);
          expect(one.E / one.G).toBeCloseTo(1, 3);
          expect(Math.abs(one.mean - other.mean) * Math.sqrt(one.E)).toBeLessThan(2e-3);
          // The normals of the shader are the right ones.
          for (const [sign, { normal }] of [
            [1, one],
            [-1, other],
          ] as const)
            expect(Math.abs(dot(normalOf(at(u, step), sign * e), normal))).toBeCloseTo(1, 4);
        }
  });

  it('are not one torus moved, nor its mirror image: one is more spread out', () => {
    // The mean square of the distance from the middle, by area, stays the same in any motion or mirror.
    const spread = (e: number) => {
      const [sum, square] = [
        [0, 0, 0],
        [0, 0],
      ];
      for (let step = 0; step < STEPS; step += 32)
        for (let i = 0; i < 64; i++) {
          const u = (i * Math.PI) / 32;
          const [p, q] = [u, u + 1e-4].map((x) => twin(at(x, step), e));
          // Small squares stay squares.
          const area = dot(minus(q, p), minus(q, p));
          p.forEach((x, k) => (sum[k] += area * x));
          square[0] += area;
          square[1] += area * dot(p, p);
        }
      return square[1] / square[0] - sum.reduce((s, x) => s + (x / square[0]) ** 2, 0);
    };
    expect(spread(-0.9) / spread(0.9)).toSatisfy((x: number) => Math.abs(Math.log(x)) > 0.1);
    expect(spread(-0.01) / spread(0.01)).toBeCloseTo(1, 1);
  });

  it('have other straight distances between matching points', () => {
    const spots = [0, 700, 1300, 2300, 3300].map((step, i) => at(1.3 * i, step));
    let most = 0;
    for (const p of spots)
      for (const q of spots) {
        const [a, b] = [0.8, -0.8].map((e) => Math.hypot(...minus(twin(p, e), twin(q, e))));
        most = Math.max(most, Math.abs(a - b) / (a + b || 1));
      }
    expect(most).toBeGreaterThan(0.05);
  });

  it('begin as one', () => {
    const p = at(1, 500);
    expect(twin(p, 0)).toEqual(twin(p, -0).map((x) => x));
  });
});
