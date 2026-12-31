import { toMatrix } from '../../engines/nodes';
import { stage } from '../../engines/stage';
import { type Mat, multiply, rotation } from '../../maths/geometry';
import type { Scene } from '../../shell/Canvas';
import { Flight } from '../../shell/flight';
import { look } from './look';
import { feet, moved, type Place, type Space, tangent } from './model';
import { RADIUS } from './pillars';

/** Between pillars, and how many rings of them stand round the first. */
const APART = 1.15;
const RINGS = 4;
/** The eye keeps this distance from the middle of a pillar. */
const CLEAR = RADIUS + 0.06;

/** Halfway between two rows, looking along them. */
const START: Place = { at: [-0.62, 0.25 * Math.sqrt(3) * APART], turn: 0, height: 0 };
const AHEAD = multiply(rotation([0, 1, 0, 0], -Math.PI / 2 + 0.16), rotation([1, 0, 0, 0], 0.1));

export async function enter(host: HTMLElement, view: Space): Promise<Scene<Space>> {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const { colour, uniforms, set } = look();
  let eye = START;
  let pillars = feet(view.k, APART, RINGS);

  /** Takes up the step in the pose, which itself only turns. */
  const settle = (pose: Mat): Mat => {
    const [x, y, z] = [pose[0][3], pose[1][3], pose[2][3]];
    const next = moved(view, eye, [x, -z], y);
    const blocked = pillars.some(({ foot }) => {
      const gap = Math.hypot(foot[0] - next.at[0], foot[1] - next.at[1]);
      const size = 1 + (view.k / 4) * (next.at[0] ** 2 + next.at[1] ** 2);
      return gap / size < CLEAR;
    });
    // On a sphere, the drawing has no place for the far side.
    const edge =
      view.k > 0 && Math.hypot(...next.at) > tangent(view.k / 4, 2.6 / Math.sqrt(view.k));
    if (!blocked && !edge) eye = next;
    return [
      [pose[0][0], pose[0][1], pose[0][2], 0],
      [pose[1][0], pose[1][1], pose[1][2], 0],
      [pose[2][0], pose[2][1], pose[2][2], 0],
      [0, 0, 0, 1],
    ];
  };
  const flight = new Flight(0, 1, AHEAD, settle, !calm, () => easel.wake());
  const show = () => {
    uniforms.eye.value.copy(toMatrix(flight.pose));
    set(view, eye, pillars);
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
      view = next;
      eye = START;
      pillars = feet(view.k, APART, RINGS);
      show();
      easel.wake();
    },
    dispose() {
      deaf();
      easel.dispose();
    },
  };
}
