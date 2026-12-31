import { describe, expect, it } from 'vitest';
import { FAMILIES, type Motion, point, type Triple } from '../../src/exhibits/minimal/model';
import { after, crystal, GYROID, halfTurns, tile } from '../../src/exhibits/minimal/schwarz';

const minus = (a: Triple, b: Triple): Triple => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: Triple, b: Triple) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Triple, b: Triple): Triple => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const SAMPLES = [0.13, 0.31, 0.52, 0.77, 0.9];

describe('minimal surfaces', () => {
  it('have mean curvature zero, and bend without stretching or tilting', () => {
    for (const family of Object.values(FAMILIES)) {
      const h = 2e-4;
      for (const s of SAMPLES)
        for (const t of SAMPLES) {
          const w = family.at(s, t);
          const sizes = [0, 0.4, 1, Math.PI / 2].map((turn) => {
            const X = (du: number, dv: number) => point(family.curve, [w[0] + du, w[1] + dv], turn);
            const [u, v] = [minus(X(h, 0), X(-h, 0)), minus(X(0, h), X(0, -h))];
            const n = cross(u, v);
            const size = Math.hypot(...n);
            const right = family.normal(w);
            n.forEach((x, i) => expect(x / size).toBeCloseTo(right[i], 4));
            // The trace of the second form against the first.
            const [E, F, G] = [dot(u, u), dot(u, v), dot(v, v)].map((x) => x / (4 * h * h));
            const bend = (a: Triple, b: Triple) => {
              const middle = X(0, 0);
              return dot(minus(minus(a, middle), minus(middle, b)), right) / (h * h);
            };
            const [L, N] = [bend(X(h, 0), X(-h, 0)), bend(X(0, h), X(0, -h))];
            const M =
              (dot(minus(X(h, h), X(h, -h)), right) - dot(minus(X(-h, h), X(-h, -h)), right)) /
              (4 * h * h);
            const det = E * G - F * F;
            const mean = (E * N - 2 * F * M + G * L) / (2 * det);
            const gauss = (L * N - M * M) / det;
            // Small beside the curvatures themselves.
            expect(Math.abs(mean) / Math.sqrt(-gauss)).toBeLessThan(2e-3);
            return E;
          });
          for (const size of sizes) expect(size / sizes[0]).toBeCloseTo(1, 4);
        }
    }
  });

  it('a quarter turn makes a helicoid of the catenoid', () => {
    for (const [u, v] of [
      [0.3, 1],
      [2, -0.7],
      [-1, 0.2],
    ]) {
      const [x, y, z] = point(FAMILIES.catenoid.curve, [u, v], 0);
      expect(Math.hypot(x, y)).toBeCloseTo(Math.cosh(z), 12);
      const [a, b, c] = point(FAMILIES.catenoid.curve, [u, v], Math.PI / 2);
      expect(a * Math.cos(c) + b * Math.sin(c)).toBeCloseTo(0, 12);
    }
  });
});

const move = (m: Motion, [x, y, z]: Triple): Triple => {
  const [a, b, c] = m.map((r) => r[0] * x + r[1] * y + r[2] * z + r[3]);
  return [a, b, c];
};

describe('the surface of Costa', () => {
  const { at, curve, normal, copies } = FAMILIES.costa;

  it('is whole: its four parts meet along their edges', () => {
    const next = copies(0)[3];
    for (const s of SAMPLES) {
      const from = move(next, point(curve, [0.5, s / 2], 0));
      expect(Math.hypot(...minus(from, point(curve, [s / 2, 0.5], 0)))).toBeLessThan(1e-9);
    }
  });

  it('has total curvature -12 pi: its normals cover the sphere three times', () => {
    const n = 400;
    const solid = (a: Triple, b: Triple, c: Triple) =>
      2 * Math.atan2(dot(a, cross(b, c)), 1 + dot(a, b) + dot(b, c) + dot(c, a));
    let total = 0;
    const row = (i: number) =>
      Array.from({ length: n + 1 }, (_, j) =>
        normal(at((i + 1e-4) / (n + 2e-4), (j + 1e-4) / (n + 2e-4))),
      );
    let last = row(0);
    for (let i = 1; i <= n; i++) {
      const next = row(i);
      for (let j = 0; j < n; j++)
        total += solid(last[j], next[j], next[j + 1]) + solid(last[j], next[j + 1], last[j + 1]);
      last = next;
    }
    expect((4 * total) / Math.PI).toBeCloseTo(-12, 2);
  });
});

describe('the surfaces of Schwarz and the gyroid', () => {
  /** The shifts between tiles that stand alike: a tile is the same after half a turn about its middle. */
  const shifts = (turn: number) =>
    crystal(turn)
      .filter((m) => [0, 1, 2].every((i) => Math.abs(Math.abs(m[i][i]) - 1) < 1e-6) && m[2][2] > 0)
      .map((m): Triple => [m[0][3], m[1][3], m[2][3]])
      .filter((x) => Math.hypot(...x) > 1e-6);

  /** The area of a tile: |F'|^2 / 2 over the square. */
  const area = (() => {
    const n = 160;
    let sum = 0;
    const X = Array.from({ length: n + 1 }, (_, i) =>
      Array.from({ length: n + 1 }, (_, j) => {
        const { at } = FAMILIES.schwarz;
        return point(tile, at(i / n, j / n), 0);
      }),
    );
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        const [a, b, c, d] = [X[i][j], X[i + 1][j], X[i + 1][j + 1], X[i][j + 1]];
        sum += Math.hypot(...cross(minus(c, a), minus(d, b))) / 2;
      }
    return sum;
  })();

  it('repeat in three directions, with the areas known for their cells', () => {
    // P, the gyroid and D.
    for (const [turn, known] of [
      [0, 2.3451],
      [GYROID, 2.4533],
      [Math.PI / 2, 2.4177],
    ]) {
      const all = shifts(turn);
      const triples = all.flatMap((a, i) =>
        all.slice(0, i).flatMap((b, j) => all.slice(0, j).map((c) => [a, b, c] as const)),
      );
      const size = ([a, b, c]: readonly [Triple, Triple, Triple]) => Math.abs(dot(cross(a, b), c));
      const real = triples.filter((x) => size(x) > 1e-3);
      const [a, b, c] = real.reduce((least, x) => (size(x) < size(least) - 1e-9 ? x : least));
      const cell = size([a, b, c]);
      // Every shift is a whole combination of these three.
      for (const x of all)
        for (const [p, q] of [
          [b, c],
          [c, a],
          [a, b],
        ]) {
          const part = dot(cross(p, q), x) / dot(cross(a, b), c);
          expect(part).toBeCloseTo(Math.round(part), 4);
        }
      // Twelve tiles to a cell of genus three.
      expect((12 * area) / cell ** (2 / 3)).toBeCloseTo(known, 2);
    }
  });

  it('goes round each corner with six tiles, however far it is bent', () => {
    for (const turn of [0, 0.3, GYROID, 1.2, Math.PI / 2]) {
      const [right, up, left, down] = halfTurns(turn);
      const round = [right, down, left, up, right, down].reduce(after);
      round.forEach((row, i) =>
        row.forEach((x, j) => expect(x).toBeCloseTo(i === j ? (i < 2 ? -1 : 1) : 0, 5)),
      );
    }
  });
});
