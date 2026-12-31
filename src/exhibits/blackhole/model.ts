/**
 * A black hole of anti-de Sitter space whose horizon is a closed surface of genus 2. Outside it
 *
 *     ds^2 = -(r^2 - 1) dt^2 + dr^2 / (r^2 - 1) + r^2 dH^2,
 *
 * where dH is the hyperbolic plane, glued up from an octagon. With r = coth h, dt^2 along light is
 * dh^2 + cosh^2 h dH^2: hyperbolic space, where h is the height over a plane. That plane is the edge of
 * anti-de Sitter space, which sends light back, and the horizon is infinitely high.
 */
import type { Cell } from '../../maths/cell';
import { form, invert, type Mat, type Vec, translation } from '../../maths/geometry';

/** From the middle of the octagon to a side, where all its angles are an eighth of a turn. */
const SIDE = Math.acosh(1 / Math.tan(Math.PI / 8));

/** The cell: a hall over the octagon without floor or ceiling, each wall glued to the opposite one. */
export const HALL: Cell = (() => {
  const faces = Array.from({ length: 8 }, (_, i) => {
    const angle = (Math.PI * i) / 4;
    const [x, y] = [Math.cos(angle), Math.sin(angle)];
    const plane: Vec = [x * Math.cosh(SIDE), y * Math.cosh(SIDE), 0, -Math.sinh(SIDE)];
    return { plane, glue: invert(-1, translation(-1, [x, y, 0, 0], 2 * SIDE)) };
  });
  const point: Vec = [0, 0, 0, 1];
  const raised = ([a, b, c, d]: Vec): Vec => [a, b, c, -d];
  return {
    k: -1,
    faces,
    edges: faces.map(({ plane }, i) => ({
      ends: [point, point],
      faces: [i, (i + 1) % 8],
      product: form(-1, raised(plane), raised(faces[(i + 1) % 8].plane)),
    })),
    inradius: SIDE,
    circumradius: Infinity,
  };
})();

/** The height of a pose or a point over the edge. */
export const height = (pose: Mat) => Math.asinh(pose[2][3]);

/**
 * The factor by which a clock at the first height is seen to run slow from the second: clocks run as
 * sqrt(r^2 - 1) = 1 / sinh h.
 */
export const slowed = (there: number, here: number) => Math.sinh(here) / Math.sinh(there);
