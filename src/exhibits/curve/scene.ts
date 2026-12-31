/** Inside the figure-eight knot, looking out as far as the dial says. */
import { toMatrix } from '../../engines/nodes';
import { Stage } from '../../engines/stage';
import { type Mat, multiply, rotation, translation, unit } from '../../maths/geometry';
import { COMPLETE, surgery } from '../../maths/knot';
import { carryBack, climb, type Station } from '../../maths/station';
import { tetrahedra } from '../../maths/tetrahedra';
import type { Scene } from '../../shell/Canvas';
import { Flight } from '../../shell/flight';
import { look } from './look';

/** Seconds in which the sky unfolds when you come in. */
const OPENING = 9;

const ENTRANCE: Station = {
  room: 0,
  pose: multiply(translation(-1, unit(0, [0.3, 0.2, 0.9, 0]), 0.1), rotation([0, 1, 0, 0], 0.4)),
};

export async function enter(
  host: HTMLElement,
  view: { sight: number },
): Promise<Scene<{ sight: number }>> {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const both = tetrahedra(surgery(COMPLETE, 0)!);
  const { colour, uniforms, start, base, sight } = look(both);
  let opened = calm ? 1 : 0;
  let station = ENTRANCE;
  let height = 0;
  const put = (pose: Mat): Mat => {
    station = carryBack(
      both,
      { room: station.room, pose },
      (room, wall) => (height += climb(room, wall)),
    );
    return station.pose;
  };
  const flight = new Flight(-1, 0.35, ENTRANCE.pose, put, !calm, () => stage.wake());
  const show = () => {
    uniforms.eye.value.copy(toMatrix(flight.pose));
    start.value = station.room;
    base.value = height;
    sight.value = view.sight * opened;
  };
  show();
  const stage = await Stage.create(host, {
    colour,
    uniforms,
    // The folds are finer than pixels: only many samples show their mean.
    samples: 128,
    advance(seconds) {
      const flying = flight.advance(seconds);
      const opening = opened < 1;
      opened = Math.min(1, opened + seconds / OPENING);
      show();
      return flying || opening;
    },
  });
  const deaf = flight.listen(host);
  stage.wake();
  return {
    set(next) {
      view = next;
      opened = 1;
      show();
      stage.wake();
    },
    dispose() {
      deaf();
      stage.dispose();
    },
  };
}
