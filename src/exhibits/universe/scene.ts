/** The exhibit without its panel: a universe, your craft in it, and the picture on a canvas. */
import { toMatrix } from '../../engines/nodes';
import { Stage } from '../../engines/stage';
import { invert, type Mat, multiply, rotation, translation, unit } from '../../maths/geometry';
import { images, place } from '../../maths/pose';
import { cell, type SpaceId } from '../../maths/spaces';
import type { Scene } from '../../shell/Canvas';
import { Flight } from '../../shell/flight';
import { MOST_CRAFTS, settle, sizesOf } from './model';
import { sky } from './sky';

export interface View {
  sight: number;
  walls: boolean;
}

/** Seconds in which a universe opens up when you enter it. */
const OPENING = 6;

/** Where you enter: off the middle, looking past the lamp. */
export function entrance(id: SpaceId): Mat {
  const { k, inradius } = cell(id);
  const aside = translation(k, unit(0, [0.5, 0.35, 0.8, 0]), 0.6 * inradius);
  return multiply(aside, multiply(rotation([0, 1, 0, 0], 0.75), rotation([1, 0, 0, 0], -0.3)));
}

export async function enter(
  host: HTMLElement,
  id: SpaceId,
  from: Mat | null,
  view: View,
  moved: (pose: Mat, still: boolean) => void,
): Promise<Scene<View>> {
  const here = cell(id);
  const sizes = sizesOf(here);
  const { colour, uniforms } = sky(here, sizes);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const flight = new Flight(
    here.k,
    here.inradius,
    from ?? entrance(id),
    (pose) => settle(here, sizes, pose),
    !from && !calm,
    () => stage.wake(),
  );
  let opened = from || calm ? 1 : 0;
  const see = () => {
    uniforms.sight.value = view.sight * opened ** 2;
    uniforms.walls.value = view.walls ? 1 : 0;
  };
  const show = () => {
    uniforms.eye.value.copy(toMatrix(flight.pose));
    const crafts = images(here, sizes.craft, flight.pose, MOST_CRAFTS);
    crafts.forEach((pose, i) => {
      uniforms.crafts[i].copy(toMatrix(invert(here.k, pose)));
      uniforms.places[i].set(...place(pose));
    });
    uniforms.count.value = crafts.length;
  };
  see();
  show();
  const stage = await Stage.create(host, {
    colour,
    uniforms,
    advance(seconds) {
      const flying = flight.advance(seconds);
      const opening = opened < 1;
      opened = Math.min(1, opened + seconds / OPENING);
      if (opening) see();
      show();
      moved(flight.pose, !flying && !opening);
      return flying || opening;
    },
  });
  const deaf = flight.listen(host);
  stage.wake();
  return {
    set(next: View) {
      view = next;
      opened = 1;
      see();
      stage.wake();
    },
    dispose() {
      deaf();
      stage.dispose();
    },
  };
}
