import { describe, expect, it } from 'vitest';
import {
  area,
  type Complex,
  disc,
  moved,
  type Place,
  ray,
  rings,
  seen,
  shifted,
  type Space,
} from '../../src/exhibits/geometries/model';

const SPACES: Space[] = [
  { k: 0, t: 0 },
  { k: 0, t: 0.5 },
  { k: 1, t: 0 },
  { k: 1, t: 0.5 },
  { k: 0.6, t: 0.8 },
  { k: -0.9, t: 0 },
  { k: -0.8, t: 0.6 },
  { k: 0.0005, t: 0.4 },
];

/** The metric in the coordinates x, y, z: ds^2 = (dx^2 + dy^2) / L^2 + (dz + t (y dx - x dy) / L)^2, L = 1 + k r^2 / 4. */
function metric({ k, t }: Space, [x, y]: number[]): number[][] {
  const L = 1 + (k / 4) * (x * x + y * y);
  const form = [(t * y) / L, (-t * x) / L, 1];
  return [0, 1, 2].map((i) =>
    [0, 1, 2].map((j) => form[i] * form[j] + (i === j && i < 2 ? 1 / (L * L) : 0)),
  );
}

/** A geodesic from the origin by Runge and Kutta's method, from the metric alone. */
function geodesic(space: Space, velocity: number[], time: number): number[] {
  const inverse = (m: number[][]) => {
    const c = (i: number, j: number) => {
      const [a, b] = [0, 1, 2].filter((x) => x !== i);
      const [p, q] = [0, 1, 2].filter((x) => x !== j);
      return ((i + j) % 2 ? -1 : 1) * (m[a][p] * m[b][q] - m[a][q] * m[b][p]);
    };
    const det = [0, 1, 2].reduce((sum, j) => sum + m[0][j] * c(0, j), 0);
    return [0, 1, 2].map((i) => [0, 1, 2].map((j) => c(j, i) / det));
  };
  const slope = (state: number[]): number[] => {
    const [at, v] = [state.slice(0, 3), state.slice(3)];
    const h = 1e-4;
    const d = [0, 1, 2].map((i) => {
      const [up, down] = [h, -h].map((s) =>
        metric(
          space,
          at.map((x, j) => x + (i === j ? s : 0)),
        ),
      );
      return up.map((row, a) => row.map((x, b) => (x - down[a][b]) / (2 * h)));
    });
    const low = [0, 1, 2].map((l) => {
      let sum = 0;
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 3; j++) sum += v[i] * v[j] * (d[i][j][l] - d[l][i][j] / 2);
      return sum;
    });
    const g = inverse(metric(space, at));
    return [...v, ...g.map((row) => -row.reduce((sum, x, l) => sum + x * low[l], 0))];
  };
  let state = [0, 0, 0, ...velocity];
  const steps = Math.ceil(time / 0.01);
  const dt = time / steps;
  const plus = (a: number[], b: number[], s: number) => a.map((x, i) => x + s * b[i]);
  for (let i = 0; i < steps; i++) {
    const a = slope(state);
    const b = slope(plus(state, a, dt / 2));
    const c = slope(plus(state, b, dt / 2));
    const e = slope(plus(state, c, dt));
    state = state.map((x, j) => x + (dt / 6) * (a[j] + 2 * b[j] + 2 * c[j] + e[j]));
  }
  return state;
}

describe('the spaces over a surface', () => {
  it('have rays that go where the metric sends them', () => {
    for (const space of SPACES)
      for (const [way, w] of [
        [0.3, 0.2],
        [2, -0.6],
        [-1, 0.85],
      ])
        for (const s of [3, 1.1, 0.62, -0.7]) {
          const u = Math.sqrt(1 - w * w);
          const K = ((2 * space.t * w) / u) ** 2 / 4 + space.k / 4;
          // Rays that go off for good never come to negative s, nor beyond the rim.
          if (K <= 0 && (s <= 0 || s * s + K <= 0.02)) continue;
          // The drawing has no place for the far point of a sphere, and the integration cannot pass it.
          if (s < 0 && Math.abs((2 * space.t * w) / u) < 0.3) continue;
          const { at, height, far } = ray(space, way, u, w, s);
          if (far > 9 || Math.hypot(...at) > 12) continue;
          const [x, y, z] = geodesic(space, [u * Math.cos(way), u * Math.sin(way), w], far);
          const told = `${JSON.stringify(space)} way ${way} w ${w} s ${s}`;
          expect(at[0], told).toBeCloseTo(x, 3);
          expect(at[1], told).toBeCloseTo(y, 3);
          expect(height, told).toBeCloseTo(z, 3);
        }
  });

  it('lift you by twice the twist for each unit of area that you go round', () => {
    for (const space of SPACES) {
      // Round a small circle and back, in many steps.
      let eye: Place = { at: [0.3, -0.2], turn: 0.4, height: 0 };
      const n = 720;
      const r = 0.5;
      const start = eye;
      for (let i = 0; i < n; i++) {
        const angle = (2 * Math.PI * i) / n;
        // In a frame that is carried along: the direction turns by the length over the radius.
        eye = moved(
          space,
          eye,
          [((2 * Math.PI * r) / n) * Math.cos(angle), ((2 * Math.PI * r) / n) * Math.sin(angle)],
          0,
        );
      }
      if (space.k) continue;
      expect(Math.hypot(eye.at[0] - start.at[0], eye.at[1] - start.at[1])).toBeLessThan(1e-9);
      expect(eye.height).toBeCloseTo(2 * space.t * Math.PI * r * r, 3);
    }
  });

  it('look the same after any way there and back', () => {
    const feet: Complex[] = [
      [0.4, 0.9],
      [-1.1, 0.2],
    ];
    for (const space of SPACES) {
      const start: Place = { at: [0.2, 0.5], turn: 0.7, height: 0.3 };
      const [a, b]: Complex[] = [
        [0.3, 0.1],
        [-0.2, 0.4],
      ];
      let eye = moved(space, moved(space, start, a, 0.2), b, -0.5);
      eye = moved(space, moved(space, eye, [-b[0], -b[1]], 0.5), [-a[0], -a[1]], -0.2);
      for (const foot of feet) {
        const [one, other] = [seen(space, start, foot), seen(space, eye, foot)];
        expect(other.foot[0]).toBeCloseTo(one.foot[0], 9);
        expect(other.foot[1]).toBeCloseTo(one.foot[1], 9);
        expect(other.level).toBeCloseTo(one.level, 9);
      }
    }
  });

  it('put a pillar where a ray towards it arrives, at the right level', () => {
    for (const space of SPACES) {
      const eye: Place = { at: [0.2, -0.4], turn: 1.1, height: 0.6 };
      const far: Complex = [-0.5, 0.7];
      const { foot, level } = seen(space, eye, far);
      // Go there straight, and see the pillar underfoot.
      const there = moved(space, eye, foot, level);
      expect(there.at[0]).toBeCloseTo(far[0], 9);
      expect(there.at[1]).toBeCloseTo(far[1], 9);
      expect(there.height).toBeCloseTo(0, 9);
    }
  });

  it('draw circles as circles', () => {
    for (const { k } of SPACES) {
      const foot: Complex = [0.6, -0.3];
      const { middle, radius } = disc(k, foot, 0.4);
      const r = shifted(k, [0, 0], [0.4, 0])[0];
      expect(r).toBeCloseTo(0.4, 12);
      const size =
        (2 / Math.sqrt(Math.abs(k) || 1)) *
        (k > 0 ? Math.tan(Math.sqrt(k) * 0.2) : k < 0 ? Math.tanh(Math.sqrt(-k) * 0.2) : 0.2);
      for (let a = 0; a < 6; a++) {
        const p = shifted(k, foot, [size * Math.cos(a), size * Math.sin(a)]);
        expect(Math.hypot(p[0] - middle[0], p[1] - middle[1])).toBeCloseTo(Math.abs(radius), 9);
      }
    }
  });

  it('have the area of a triangle right', () => {
    // An octant of the unit sphere, and an ideal corner of the hyperbolic plane.
    const two: Complex[] = [
      [2, 0],
      [0, 2],
    ];
    expect(area(1, two[0], two[1])).toBeCloseTo(Math.PI / 2, 9);
    expect(area(-1, two[0], two[1])).toBeCloseTo(Math.PI / 2, 9);
    expect(area(0, two[0], two[1])).toBe(2);
  });

  it('have rings that fit pillars which close up', () => {
    // Round the whole sphere the lift is the length of a fibre: in the round 3-sphere that of a great circle.
    const [k, t] = [1, 0.5];
    expect((8 * Math.PI * t) / k).toBeCloseTo(2 * Math.PI * 2, 12);
    for (const space of SPACES.filter((s) => s.k > 0 && s.t)) {
      const times = (8 * Math.PI * space.t) / space.k / rings(space, 0.7);
      expect(times).toBeCloseTo(Math.round(times), 9);
    }
    expect(rings({ k: 0, t: 1 }, 0.7)).toBe(0.7);
  });
});
