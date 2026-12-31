/** Inside the figure-eight knot, while a slope is chosen: the space changes round you. */
import { toMatrix } from '../../engines/nodes';
import { Stage } from '../../engines/stage';
import { type Mat, multiply, rotation, translation, unit } from '../../maths/geometry';
import type { Scene } from '../../shell/Canvas';
import { Flight } from '../../shell/flight';
import { look } from './look';
import { type Station } from '../../maths/station';
import { fill, type Filled, settle, type Slope } from './model';

const CRAFT = 0.03;
/** Shares of the way to a new slope that are left fade at this rate, per second. */
const EASE = 5;

export const ENTRANCE: Station = {
  room: 0,
  pose: multiply(translation(-1, unit(0, [0.3, 0.2, 0.9, 0]), 0.12), rotation([0, 1, 0, 0], 0.5)),
};

/** Slopes in the plane turned inside out, so that the unfilled knot is at 0. */
const turned = ({ p, q }: Slope) => [p / (p * p + q * q), q / (p * p + q * q)];

export async function enter(
  host: HTMLElement,
  view: Slope,
  changed: (filled: Filled) => void,
): Promise<Scene<Slope>> {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const { colour, uniforms, start, set } = look();
  let filled = fill(view)!;
  let now = turned(view);
  let station = ENTRANCE;
  const put = (pose: Mat): Mat => {
    station = settle(filled, { room: station.room, pose }, CRAFT);
    return station.pose;
  };
  const flight = new Flight(-1, 0.35, ENTRANCE.pose, put, !calm, () => stage.wake());
  const show = () => {
    set(filled);
    uniforms.eye.value.copy(toMatrix(flight.pose));
    start.value = station.room;
  };
  const take = (next: Filled | null) => {
    if (!next) return;
    filled = next;
    flight.pose = put(flight.pose);
    changed(filled);
  };
  show();
  changed(filled);
  const stage = await Stage.create(host, {
    colour,
    uniforms,
    advance(seconds) {
      const flying = flight.advance(seconds);
      const target = turned(view);
      const left = Math.hypot(target[0] - now[0], target[1] - now[1]);
      const changing = left > 0;
      if (changing) {
        const share = left < 1e-4 || calm ? 1 : 1 - Math.exp(-EASE * seconds);
        now = now.map((x, i) => x + (target[i] - x) * share);
        const size = now[0] ** 2 + now[1] ** 2;
        take(share === 1 ? fill(view) : fill({ p: now[0] / size, q: now[1] / size }));
        if (share === 1) now = target;
      }
      show();
      return flying || changing;
    },
  });
  const deaf = flight.listen(host);
  stage.wake();
  return {
    set(next) {
      view = next;
      stage.wake();
    },
    dispose() {
      deaf();
      stage.dispose();
    },
  };
}
