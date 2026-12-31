import { float, int, vec4 } from 'three/tsl';
import { expect, it } from 'vitest';
import { vectors } from '../../src/engines/nodes';
import { climbing } from '../../src/exhibits/curve/look';
import { add, apply, dot, form, IDENTITY, type Vec } from '../../src/maths/geometry';
import { COMPLETE, surgery } from '../../src/maths/knot';
import { climb } from '../../src/maths/station';
import { tetrahedra } from '../../src/maths/tetrahedra';
import { directions } from '../reference';
import { evaluate } from './evaluate';

const both = tetrahedra(surgery(COMPLETE, 0)!);

/** How far a ray climbs up to a distance, and through how many walls, in 64 bits and small steps. */
function walk(d: Vec, far: number) {
  let [p, room, height, walls]: [Vec, number, number, number] = [[0, 0, 0, 1], 0, 0, 0];
  for (let gone = 0; gone < far;) {
    // A step to the first wall, found by halving.
    const at = (t: number) =>
      add(
        [p[0] * Math.cosh(t), p[1] * Math.cosh(t), p[2] * Math.cosh(t), p[3] * Math.cosh(t)],
        d,
        Math.sinh(t),
      );
    const outside = (t: number) => both[room].planes.findIndex((n) => dot(n, at(t)) > 0);
    let [low, high] = [0, 0.01];
    while (outside(high) < 0 && gone + high < far) high += 0.01;
    if (outside(high) < 0) break;
    for (let i = 0; i < 50; i++) {
      const middle = (low + high) / 2;
      if (outside(middle) < 0) low = middle;
      else high = middle;
    }
    gone += high;
    if (gone > far) break;
    const wall = outside(high);
    const glue = both[room].glue[wall];
    const [q, way] = [
      at(high),
      add(
        [
          d[0] * Math.cosh(high),
          d[1] * Math.cosh(high),
          d[2] * Math.cosh(high),
          d[3] * Math.cosh(high),
        ],
        p,
        Math.sinh(high),
      ),
    ];
    height += climb(room, wall);
    walls++;
    [p, d, room] = [apply(glue, q), apply(glue, way), 1 - room];
  }
  return { height, walls };
}

it.each([3, 5.5])('climbs as a walk in small steps does, up to a distance of %d', async (far) => {
  const n = 256;
  const ways = directions(IDENTITY, n);
  const follow = climbing(both);
  const towards = vectors(ways);
  const found = await evaluate(n, false, (i) => {
    const height = float(0).toVar();
    // The last 0.35 count in part: a sight that is longer by as much counts what lies before in full.
    follow(
      int(0),
      { from: vec4(0, 0, 0, 1), towards: towards(i), pixel: float(1e-6) },
      float(far),
      height,
    );
    return vec4(height, 0, 0, 0);
  });
  let compared = 0;
  ways.forEach((d, i) => {
    // No wall in the last stretch, and a direction that is off by a millionth must not matter.
    const nudged = add(d, [1e-6, -1e-6, 1e-6, 0]);
    const size = 1 / Math.sqrt(form(-1, nudged, nudged));
    const other = nudged.map((x) => x * size) as unknown as Vec;
    const [whole, less, near] = [walk(d, far), walk(d, far - 0.36), walk(other, far)];
    if (whole.walls !== less.walls || whole.height !== near.height) return;
    compared++;
    expect([i, found[i][0]]).toEqual([i, whole.height]);
  });
  expect(compared).toBeGreaterThan(n * 0.2);
});
