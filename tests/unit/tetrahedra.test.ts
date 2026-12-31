import { describe, expect, it } from 'vitest';
import { apply, dot, form, multiply, type Mat, type Vec, IDENTITY } from '../../src/maths/geometry';
import { COMPLETE, surgery } from '../../src/maths/knot';
import { GLUE, SIDES, tetrahedra } from '../../src/maths/tetrahedra';

const close = (a: Mat, b: Mat, digits: number) =>
  a.forEach((row, i) => row.forEach((x, j) => expect(x).toBeCloseTo(b[i][j], digits)));

describe.each([
  [COMPLETE, 0],
  [5, 1],
  [7, 3],
  [5.5, 1.3],
  [-6, 1],
  [0, 2.5],
])('the tetrahedra of slope (%d, %d)', (p, q) => {
  const both = tetrahedra(surgery(p, q)!);

  it('lie about their middles, as far from every face', () => {
    for (const { planes } of both)
      for (const plane of planes) {
        expect(plane[3]).toBeLessThan(0);
        expect(plane[3]).toBeCloseTo(planes[0][3], 9);
        expect(form(-1, plane, plane)).toBeCloseTo(1, 9);
      }
  });

  it('are glued by isometries, there and back', () => {
    both.forEach(({ glue, planes }, t) =>
      SIDES.forEach((i) => {
        const [there, back] = [glue[i], both[1 - t].glue[GLUE[i][i]]];
        close(multiply(back, there), IDENTITY, 7);
        const metric = multiply(
          there.map((_, r) => there.map((row) => row[r])) as unknown as Mat,
          there.map((row, r) => row.map((x) => (r === 3 ? -x : x))) as unknown as Mat,
        );
        close(
          metric,
          IDENTITY.map((row, r) => row.map((x) => (r === 3 ? -x : x))) as unknown as Mat,
          7,
        );
        // Orientation is kept: what is just outside this face is just inside the other.
        const outside = apply(there, [
          ...planes[i].slice(0, 3).map((x) => x * 1.2),
          1,
        ] as unknown as Vec);
        expect(dot(both[1 - t].planes[GLUE[i][i]], outside) * Math.sign(outside[3])).toBeLessThan(
          0,
        );
      }),
    );
  });

  it('close up around their edges', () => {
    // Round an edge from tetrahedron to tetrahedron, six in all, and back to where one was.
    for (const [a, b] of [
      [0, 1],
      [0, 2],
      [0, 3],
      [1, 2],
      [1, 3],
      [2, 3],
    ]) {
      let [t, face, other, map]: [number, number, number, Mat] = [0, a, b, IDENTITY];
      let steps = 0;
      do {
        map = multiply(both[t].glue[face], map);
        [t, face, other] = [1 - t, GLUE[face][other], GLUE[face][face]];
        steps++;
      } while (!(t === 0 && face === a && other === b) && steps < 20);
      expect(steps).toBe(6);
      close(map, IDENTITY, 6);
    }
  });

  it('agree at every face about the line in the core', () => {
    const random: Vec = [0.1, -0.2, 0.15, Math.sqrt(1 + 0.01 + 0.04 + 0.0225)];
    both.forEach(({ glue, tubes }, t) =>
      SIDES.forEach((corner) =>
        SIDES.filter((i) => i !== corner).forEach((i) => {
          const value = (ends: [Vec, Vec], x: Vec) => dot(ends[0], x) * dot(ends[1], x);
          const next = both[1 - t].tubes[GLUE[i][corner]].ends;
          const [here, there] = [
            value(tubes[corner].ends, random),
            value(next, apply(glue[i], random)),
          ];
          expect(there / here).toBeCloseTo(1, 4);
          // The square of a cosh.
          expect(here).toBeGreaterThan(1);
        }),
      ),
    );
  });
});
