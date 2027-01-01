/** A universe that empties while you watch. */
import { toMatrix } from '../../engines/nodes';
import { stage } from '../../engines/stage';
import { multiply, rotation } from '../../maths/geometry';
import type { Scene } from '../../shell/Canvas';
import { Flight } from '../../shell/flight';
import { look } from './look';
import { LAST, roomAt } from './model';
import { seldom } from '../../shell/motion';

export interface View {
  time: number;
  /** Whether time runs. */
  runs: boolean;
  speed: number;
  marks: boolean;
}

/** Hubble times in a second, while time runs. */
const PACE = 0.16;

const ENTRANCE = multiply(rotation([0, 1, 0, 0], 2.5), rotation([1, 0, 0, 0], -0.2));

export async function enter(
  host: HTMLElement,
  view: View,
  passed: (time: number) => void,
): Promise<Scene<View>> {
  const { colour, uniforms, room, speed, marks } = look();
  let { time } = view;
  const report = seldom(passed);
  const flight = new Flight(
    0,
    1,
    ENTRANCE,
    (pose) => pose,
    false,
    () => easel.wake(),
  );
  const show = () => {
    uniforms.eye.value.copy(toMatrix(flight.pose));
    room.value = roomAt(time);
    speed.value = view.speed;
    marks.value = view.marks ? 1 : 0;
  };
  show();
  const easel = await stage(host, {
    colour,
    uniforms,
    advance(seconds) {
      const flying = flight.advance(seconds);
      const running = view.runs && time < LAST;
      if (running) {
        time = Math.min(LAST, time + PACE * seconds);
        (time === LAST ? passed : report)(time);
      }
      show();
      return flying || running;
    },
  });
  const deaf = flight.listen(host);
  easel.wake();
  return {
    set(next) {
      // While time runs the page only repeats what it was told.
      if (!next.runs || !view.runs) time = next.time;
      view = next;
      easel.wake();
    },
    dispose() {
      deaf();
      easel.dispose();
    },
  };
}
