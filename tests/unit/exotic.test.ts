import { describe, expect, it } from 'vitest';
import { acrossCorner, chart, FACES, fromLocal, PUNCTURES, sigma } from '../exotic/charts';
import { mismatch, polar } from '../exotic/complex';
import type { C2 } from '../exotic/complex';
import {
  cornerCycles,
  cornerPoint,
  endPiece,
  eulerOfU,
  eulerOfX,
  eulerOfY,
  followCorner,
  glue,
  stepAround,
} from '../exotic/gluing';
import type { TubePoint } from '../exotic/gluing';
import { abelianisation, cosetCount, power, reduce } from '../exotic/group';
import {
  curveLoop,
  fibreLoop,
  meridian,
  RANK,
  relationsOfFilling,
  relationsOfW,
} from '../exotic/presentation';
import { relationsOfU } from '../exotic/words';
import { type Door, PAIRS, partner, ROUNDS, turned } from '../../src/exhibits/exotic/model';

/** Deep enough for all cutoffs to be constant at the corners, shallow enough for doubles. */
const L = 14;
const samples: C2[] = [-2.1, -0.6, 0.3, 1.9].flatMap((s) =>
  [-2.9, -1.2, 0.5, 1.7, 2.4].map((t): C2 => [polar(1.02, 3 * t), polar(Math.exp(s), t)]),
);

describe('charts', () => {
  it('sigma has order four', () => {
    const u: C2 = [
      [0.3, 0.7],
      [-0.4, 1.1],
    ];
    expect(mismatch(sigma(sigma(sigma(sigma(u)))), u)).toBeLessThan(1e-12);
  });
  it('the corner formulas name the same point of U in both tubes', () => {
    for (const face of FACES)
      for (const at of PUNCTURES) {
        const p: C2 = [polar(1e-4, 0.8), fromLocal(face, at, polar(1e-3, -0.5))];
        const other = acrossCorner(face, p);
        expect(mismatch(chart(face, p), chart(other.face, other.p))).toBeLessThan(1e-8);
      }
  });
});

describe('gluing maps', () => {
  it('are involutions, or inverse to one another', () => {
    for (const face of FACES)
      for (const p of samples) {
        const back = glue(glue({ face, p, sheet: 1 }, L), L);
        expect([back.face, back.sheet]).toEqual([face, 1]);
        expect(mismatch(back.p, p)).toBeLessThan(1e-9);
      }
  });
  it('preserve orientation', () => {
    const flat = ([z, w]: C2) => [...z, ...w];
    for (const face of FACES)
      for (const p of samples) {
        const image = (q: C2) => flat(glue({ face, p: q, sheet: 1 }, L).p);
        const h = 1e-6;
        const rows = [0, 1, 2, 3].map((i) => {
          const moved = flat(p).map((x, k) => (k === i ? x + h : x));
          const [a, b, c, d] = moved as [number, number, number, number];
          return image([
            [a, b],
            [c, d],
          ]).map((y, k) => (y - image(p)[k]!) / h);
        });
        expect(determinant(rows)).toBeGreaterThan(0);
      }
  });
});
function determinant(m: number[][]): number {
  if (m.length === 1) return m[0]![0]!;
  return m[0]!.reduce(
    (sum, x, j) =>
      sum + (j % 2 ? -x : x) * determinant(m.slice(1).map((row) => row.filter((_, k) => k !== j))),
    0,
  );
}

describe('corners', () => {
  const starts = FACES.flatMap((face) =>
    PUNCTURES.map((at): TubePoint => ({
      face,
      p: cornerPoint(face, at, [-0.7, 0.4], L),
      sheet: 1,
    })),
  );
  it('fall into four cycles of length three and three of length four', () => {
    const cycles = cornerCycles(L);
    expect(cycles.map((c) => c.length).sort()).toEqual([3, 3, 3, 3, 4, 4, 4]);
    expect(new Set(cycles.flat()).size).toBe(24);
  });
  it('return to the same point', () => {
    for (const x of starts) {
      const { end } = followCorner(x, L);
      expect(end.face).toBe(x.face);
      // near p2 = 1 on H0..H3 doubles keep only about four digits of p2 - 1 at this depth
      expect(mismatch(end.p, x.p)).toBeLessThan(1e-3);
    }
  });
  it('of length three get the same point of the end piece from all three maps kappa', () => {
    let sectors = 0;
    for (const x of starts.filter((s) => followCorner(s, L).names.length === 3)) {
      const around = [x, stepAround(x, L), stepAround(stepAround(x, L), L)];
      const points = around.flatMap((y) => endPiece(y, L) ?? []);
      sectors += points.length;
      for (const { end, kappa } of points) {
        expect(end).toBe(points[0]!.end);
        expect(mismatch(kappa, points[0]!.kappa)).toBeLessThan(1e-9);
      }
    }
    expect(sectors).toBeGreaterThan(0);
  });
});

it('Euler numbers', () => {
  expect([eulerOfU(), eulerOfY(), eulerOfX()]).toEqual([2, 4, 2]);
});

describe('coset enumeration on known groups', () => {
  it('finds orders and indices', () => {
    expect(cosetCount(1, [[1, 1, 1, 1, 1]])).toBe(5);
    const alternating5 = [[1, 1], [2, 2, 2], power([1, 2], 5)];
    expect(cosetCount(2, alternating5)).toBe(60);
    expect(cosetCount(2, alternating5, [[1, 2]])).toBe(12);
    expect(
      cosetCount(2, [
        [1, 2, -1, -2, -2],
        [2, 1, -2, -1, -1],
      ]),
    ).toBe(1);
  });
  it('gives up on an infinite group', () => expect(cosetCount(1, [], [], 1000)).toBeUndefined());
  it('abelianises', () => {
    expect(
      abelianisation(3, [
        [1, 1, 1, 1],
        [2, 2, 2, 2, 2, 2],
      ]),
    ).toEqual([2, 12, 0]);
  });
});

describe('fundamental group', () => {
  const W = relationsOfW();
  const mu = meridian();
  const t2 = curveLoop();
  it('H1(U) is Z^4', () => expect(abelianisation(7, relationsOfU())).toEqual([0, 0, 0, 0]));
  it('H1(W) is Z, generated by the meridian, with t2 its fourth power and t1 zero', () => {
    expect(abelianisation(RANK, W)).toEqual([0]);
    expect(abelianisation(RANK, [...W, mu])).toEqual([]);
    expect(abelianisation(RANK, [...W, reduce([...t2, ...power(mu, -4)])])).toEqual([0]);
    expect(abelianisation(RANK, [...W, fibreLoop()])).toEqual([0]);
  });
  it('H1 of the filling has order |A11 + 4 A01|', () => {
    expect(
      abelianisation(
        RANK,
        relationsOfFilling([
          [0, -1],
          [1, 3],
        ]),
      ),
    ).toEqual([]);
    expect(
      abelianisation(
        RANK,
        relationsOfFilling([
          [1, 1],
          [0, 1],
        ]),
      ),
    ).toEqual([5]);
    expect(
      abelianisation(
        RANK,
        relationsOfFilling([
          [0, 1],
          [-1, 3],
        ]),
      ),
    ).toEqual([7]);
  });
  it('the identity matrix gives the trivial group', () => {
    expect(
      cosetCount(
        RANK,
        relationsOfFilling([
          [1, 0],
          [0, 1],
        ]),
      ),
    ).toBe(1);
  });
  it(
    'the matrix [[1, 1], [0, 1]], with A11 + 4 A01 = 5, gives a group of order five',
    { timeout: 60000 },
    () => {
      expect(
        cosetCount(
          RANK,
          relationsOfFilling([
            [1, 1],
            [0, 1],
          ]),
          [],
          450000,
        ),
      ).toBe(5);
    },
  );
  it('the matrix of the paper gives the trivial group', { timeout: 60000 }, () => {
    // over the trivial subgroup the enumeration did not close within seven million cosets; that the
    // meridian generates the group makes it cyclic, and it is trivial because its H1 is
    const relations = relationsOfFilling([
      [0, -1],
      [1, 3],
    ]);
    expect(cosetCount(RANK, relations, [mu], 800000)).toBe(1);
    expect(abelianisation(RANK, relations)).toEqual([]);
  });
});

describe('what the pictures show', () => {
  const name = (x: TubePoint): Door => `${x.face}${x.sheet > 0 ? '+' : '-'}`;
  const p = samples[0]!;

  it('has the pairs of doors that the formulas glue', () => {
    expect(PAIRS.flat()).toHaveLength(16);
    expect(new Set(PAIRS.flat()).size).toBe(16);
    for (const face of FACES)
      for (const sheet of [1, -1] as const) {
        const door: TubePoint = { face, p, sheet };
        expect(partner(name(door))).toBe(name(glue(door, L)));
      }
  });

  it('leads round the corners as the formulas do', () => {
    const corner = (doors: readonly [Door, Door]) =>
      `${doors
        .map((d) => d.slice(0, 2))
        .sort()
        .join('')}${doors[0][2]}`;
    const shown = ROUNDS.map((round) => {
      round.forEach(([from, to], i) => {
        expect(from[2]).toBe(to[2]);
        // Through the door one comes to the one from which the next step starts.
        expect(partner(to)).toBe(round[(i + 1) % round.length]![0]);
      });
      return round.map(corner).sort().join(' ');
    });
    expect(shown.sort()).toEqual(
      cornerCycles(L)
        .map((names) => [...names].sort().join(' '))
        .sort(),
    );
  });

  it('turns the torus as the matrix of the paper does', () => {
    // It takes (t, v) to v^-1 in the old direction and t v^3 round it; here is what that makes of the old circles.
    const [[a, b], [c, d]] = turned(1);
    [a - 3, b - 1, c + 1, d].forEach((x) => expect(x).toBeCloseTo(0, 12));
    // The old circles in terms of the new: t2 = 3 long - 1 round, mu = long. So t2^-1 mu^3 = round, which is filled.
    expect([-a + 3 * b, -c + 3 * d].map((x) => Math.round(x))).toEqual([0, 1]);
    for (const s of [0, 0.3, 0.7]) {
      const [[p1, q1], [r1, s1]] = turned(s);
      expect(p1 * s1 - q1 * r1).toBeCloseTo(1, 12);
    }
    expect(turned(0).flat().map(Math.round)).toEqual([1, 0, -0, 1]);
  });
});
