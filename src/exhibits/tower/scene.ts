import { toMatrix } from '../../engines/nodes';
import { stage } from '../../engines/stage';
import { type Mat, multiply, rotation } from '../../maths/geometry';
import type { Scene } from '../../shell/Canvas';
import { Flight } from '../../shell/flight';
import { look } from './look';
import {
  carried,
  gap,
  home,
  on,
  type Pair,
  type Square,
  stepped,
  type Tower,
  tower,
  type Triple,
} from './model';

/** The eye keeps this far from the beams. */
const CLEAR = 0.05;
const AHEAD = multiply(rotation([0, 1, 0, 0], -0.42), rotation([1, 0, 0, 0], -0.16));

const start = (space: Tower) => home(space, on(space.basis, [0.5, 0.42]), 0.46 * space.tall);

export async function enter(host: HTMLElement, matrix: Square): Promise<Scene<Square>> {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const { colour, uniforms, set } = look();
  let space = tower(matrix);
  let eye: { at: Pair; z: number } = start(space);

  /** Takes up the step in the pose: along a geodesic, on which the axes of the eye are carried. */
  const settle = (pose: Mat): Mat => {
    // Height is up in the picture, and the torus lies level.
    const level = (i: number): Triple => [pose[0][i], -pose[2][i], pose[1][i]];
    const step = level(3);
    const long = Math.hypot(...step);
    const way = step.map((x) => x / (long || 1)) as unknown as Triple;
    const next = stepped(space.M, { ...eye, way }, long);
    const back = home(space, next.at, next.z);
    const free = gap(space, back.at, back.z) > CLEAR;
    if (free) eye = back;
    const [x, y, z] = [0, 1, 2].map((i) => {
      const axis = level(i);
      if (!free) return axis;
      const turn = carried(space.M, way, axis);
      const [p, q, r] = axis.map((c, k) => c + long * turn[k]);
      return [...on(back.turn, [p, q]), r] as Triple;
    });
    return [
      [x[0], y[0], z[0], 0],
      [x[2], y[2], z[2], 0],
      [-x[1], -y[1], -z[1], 0],
      [0, 0, 0, 1],
    ];
  };
  const flight = new Flight(0, 1, AHEAD, settle, !calm, () => easel.wake());
  const show = () => {
    uniforms.eye.value.copy(toMatrix(flight.pose));
    set(space, eye.at, eye.z);
  };
  show();
  const easel = await stage(host, {
    colour,
    uniforms,
    advance(seconds) {
      const flying = flight.advance(seconds);
      show();
      return flying;
    },
  });
  const deaf = flight.listen(host);
  easel.wake();
  return {
    set(next) {
      space = tower(next);
      eye = start(space);
      show();
      easel.wake();
    },
    dispose() {
      deaf();
      easel.dispose();
    },
  };
}
