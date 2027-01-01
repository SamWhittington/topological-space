import { describe, expect, it } from 'vitest';
import {
  carried,
  fits,
  grown,
  home,
  inverse,
  on,
  type Pair,
  type Square,
  type State,
  stepped,
  times,
  tower,
  type Triple,
} from '../../src/exhibits/tower/model';

const ALL: Square[] = [];
for (let a = -4; a <= 4; a++)
  for (let b = -4; b <= 4; b++)
    for (let c = -4; c <= 4; c++)
      for (let d = -4; d <= 4; d++) if (a * d - b * c === 1) ALL.push([a, b, c, d]);
const same = (p: readonly number[], q: readonly number[], digits = 9) =>
  p.forEach((x, i) => expect(x).toBeCloseTo(q[i], digits));
const SOME: Square[] = [
  [2, 1, 1, 1],
  [1, 1, 0, 1],
  [0, -1, 1, 0],
  [-3, 1, -1, 0],
  [-1, 2, 0, -1],
  [3, 2, 1, 1],
];

/** The metric at a place, for directions in coordinates. */
const metric = (M: Square, z: number): number[][] => {
  const [a, b, c, d] = grown(M, -z);
  return [
    [a * a + c * c, a * b + c * d, 0],
    [a * b + c * d, b * b + d * d, 0],
    [0, 0, 1],
  ];
};
/** Along v the vector x changes by -Gamma(v, x), from the metric and its differences alone: it depends on z only. */
function christoffel(M: Square, z: number, v: number[], x: number[]): number[] {
  const h = 1e-5;
  const [g, up, low] = [metric(M, z), metric(M, z + h), metric(M, z - h)];
  const dz = (i: number, j: number) => (up[i][j] - low[i][j]) / (2 * h);
  const d = (k: number, i: number, j: number) => (k === 2 ? dz(i, j) : 0);
  const lowered = [0, 1, 2].map((l) => {
    let sum = 0;
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++) sum += (v[i] * x[j] * (d(i, l, j) + d(j, l, i) - d(l, i, j))) / 2;
    return sum;
  });
  const [p, q] = on(inverse([g[0][0], g[0][1], g[1][0], g[1][1]]), [lowered[0], lowered[1]]);
  return [-p, -q, -lowered[2]];
}

describe('a tower of tori', () => {
  it('is glued so that no length changes, and each storey fits the next', () => {
    expect(ALL.length).toBeGreaterThan(100);
    for (const A of ALL) {
      const { M, tall, basis, hand } = tower(A);
      expect(basis[0] * basis[3] - basis[1] * basis[2]).toBeCloseTo(1.15 ** 2, 9);
      // One storey up, the two ways round are those below as the matrix mixes them.
      const glue = times(grown(M, tall), hand);
      same(times(glue, basis), times(basis, A));
      // The turn keeps lengths and the way the torus changes.
      const [a, b, c, d] = hand;
      same([a * a + c * c, b * b + d * d, a * b + c * d, a * d - b * c], [1, 1, 0, 1]);
      same(times(hand, M), times(M, hand));
    }
  });

  it('has its geometry from the trace of the matrix', () => {
    for (const A of ALL) {
      const trace = Math.abs(A[0] + A[3]);
      const still = A[1] === 0 && A[2] === 0;
      expect(tower(A).name).toBe(trace > 2 ? 'Sol' : trace === 2 && !still ? 'Nil' : 'Flat');
      const [a, b, c, d] = tower(A).M;
      // M^2 is 1, 0 or 0.
      same(times([a, b, c, d], [a, b, c, d]), trace > 2 ? [1, 0, 0, 1] : [0, 0, 0, 0]);
      if (trace === 2 && !still) expect(Math.abs(b)).toBeGreaterThan(0);
    }
    expect(fits([2, 1, 1, 1])).toBe(true);
    expect(fits([1, 9, 0, 1])).toBe(false);
  });

  it('has rays that go where the metric sends them', () => {
    for (const A of SOME) {
      const { M } = tower(A);
      for (const [i, w] of [-0.7, 0.1, 0.5].entries()) {
        const u = Math.sqrt(1 - w * w);
        const way: Triple = [u * Math.cos(1 + 2 * i), u * Math.sin(1 + 2 * i), w];
        let ray: State = { at: [0.1, -0.2], z: 0.3, way };
        // A direction across, carried along.
        let side: Triple = [0.3, 0.5, -0.8];
        let [x, v, s]: number[][] = [
          [0.1, -0.2, 0.3],
          [...on(grown(M, 0.3), [way[0], way[1]]), w],
          [...on(grown(M, 0.3), [side[0], side[1]]), side[2]],
        ];
        const h = 1 / 400;
        for (let n = 0; n < 1000; n++) {
          const half = stepped(M, ray, h / 2);
          const turn = carried(M, half.way, side);
          const middle = side.map((c, k) => c + (h / 2) * turn[k]) as unknown as Triple;
          side = side.map((c, k) => c + h * carried(M, half.way, middle)[k]) as unknown as Triple;
          ray = stepped(M, ray, h);
          // The same from the metric, by the rule of the midpoint.
          const add = (p: number[], q: number[], t: number) => p.map((c, k) => c + t * q[k]);
          const [v1, s1] = [v, s].map((c) => add(c, christoffel(M, x[2], v, c), h / 2));
          const z = x[2] + (h / 2) * v[2];
          const [dv, ds] = [v1, s1].map((c) => christoffel(M, z, v1, c));
          [x, v, s] = [add(x, v1, h), add(v, dv, h), add(s, ds, h)];
        }
        const size = Math.hypot(x[0], x[1], 1);
        same([ray.at[0] / size, ray.at[1] / size, ray.z], [x[0] / size, x[1] / size, x[2]], 3);
        expect(Math.hypot(...ray.way)).toBeCloseTo(1, 7);
        const [a, b] = on(grown(M, -x[2]), [s[0], s[1]]);
        same(side, [a, b, s[2]], 2);
      }
    }
  });

  it('comes home to the same place', () => {
    for (const A of SOME) {
      const space = tower(A);
      const start: Pair = [0.2, -0.3];
      // Up three storeys, and then some times round the torus there.
      let p: Pair = start;
      for (let i = 0; i < 3; i++) p = on(times(grown(space.M, space.tall), space.hand), p);
      const round = on(space.basis, [2, -1]);
      const found = home(space, [p[0] + round[0], p[1] + round[1]], 0.1 + 3 * space.tall);
      const right = home(space, start, 0.1);
      same(found.at, right.at, 7);
      expect(found.z).toBeCloseTo(0.1, 9);
    }
  });
});
