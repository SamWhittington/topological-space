/**
 * Anti-de Sitter space: the points of a space of five dimensions, two of them times, with
 *
 *     x^2 + y^2 + z^2 - u^2 - v^2 = -1.
 *
 * The time t is the angle in the plane of u and v. At one time space is hyperbolic space, seen as a ball.
 */
import { type Arc, arcBetween } from '../../maths/arc';
import { cellOf, elements } from '../../maths/cell';
import { apply, multiply, rotation, translation, type Mat, type Vec } from '../../maths/geometry';
import { DODECAHEDRON } from '../../maths/spaces';

/** The middle of a dodecahedron with right angles is this far from its faces. */
const RIGHT = Math.atanh(5 ** -0.25);

/** The reflection in a plane at this distance along v. */
const mirror = (v: Vec): Mat => {
  const there = translation(-1, v, 2 * RIGHT);
  // A shift by twice the distance, after the reflection in the parallel plane through the origin.
  const flip = [0, 1, 2, 3].map((i) =>
    [0, 1, 2, 3].map((j) => (i === j ? 1 : 0) - (i < 3 && j < 3 ? 2 * v[i] * v[j] : 0)),
  ) as unknown as Mat;
  return multiply(there, flip);
};

/** The edges of the honeycomb of right-angled dodecahedra, out to a distance. */
export function honeycomb(reach: number): Arc[] {
  const both = DODECAHEDRON.flatMap((v): Vec[] => [v, [-v[0], -v[1], -v[2], 0]]);
  const mirrors = both.map(mirror);
  const { edges } = cellOf(-1, mirrors);
  // Turned a little, so that no edge points at the eye.
  const turn = multiply(rotation([1, 0, 0, 0], 0.35), rotation([0, 1, 0, 0], 0.3));
  const found = new Map<string, [Vec, Vec]>();
  for (const g of elements(-1, mirrors, reach))
    for (const { ends } of edges) {
      const [a, b] = ends.map((p) => apply(g, p));
      const key = [0, 1, 2].map((i) => Math.round((a[i] + b[i]) * 1e4)).join();
      if (!found.has(key)) found.set(key, [apply(turn, a), apply(turn, b)]);
    }
  return [...found.values()].map(([a, b]) => arcBetween(-1, a, b));
}

/**
 * Where something is at the time t that was thrown at time 0 from the distance `off` along x, with this
 * rapidity in the direction n: its place in the ball. It falls freely, so it moves on a plane through the
 * middle of the five dimensions.
 */
export function thrown(
  [a, b, c]: readonly number[],
  rapidity: number,
  off: number,
  t: number,
): [number, number, number] {
  const [C, S] = [Math.cosh(rapidity), Math.sinh(rapidity)];
  const [D, E] = [Math.cosh(off), Math.sinh(off)];
  const own = Math.atan2(Math.sin(t) * D, C * Math.cos(t) - Math.sin(t) * S * a * E);
  const [x, y, z] = [
    Math.sin(own) * S * a * D + Math.cos(own) * E,
    Math.sin(own) * S * b,
    Math.sin(own) * S * c,
  ];
  const shrink = 1 + Math.sqrt(1 + x * x + y * y + z * z);
  return [x / shrink, y / shrink, z / shrink];
}

/** When light from there reaches the point n of the edge. */
export const arrival = (n: readonly number[], off: number) => Math.acos(n[0] * Math.tanh(off));
