import { studio } from '../../engines/studio';
import type { Scene } from '../../shell/Canvas';
import { look, MOST } from './look';
import type { Way } from './model';

export interface View {
  way: Way;
  /** In halves of a period. */
  time: number;
  runs: boolean;
}

/** Halves of a period in a second, and seconds of rest at the end. */
const PACE = 0.55;
const REST = 3;
const REPORT = 0.1;

export async function enter(
  host: HTMLElement,
  view: View,
  went: (time: number) => void,
): Promise<Scene<View>> {
  const { scene, set } = look();
  let { time } = view;
  let [rest, told] = [0, 0];
  const show = () => set(view.way, time);
  show();
  const easel = await studio(host, {
    scene,
    from: [0.5, 3.7, 3.1],
    at: [-0.1, 0.1, 0.05],
    field: 38,
    reach: [1.2, 8],
    glow: 0.15,
    advance(seconds) {
      if (view.runs) {
        time = Math.min(MOST, time + PACE * seconds);
        if (time === MOST && (rest += seconds) > REST) [time, rest] = [0, 0];
        if ((told += seconds) > REPORT) {
          told = 0;
          went(time);
        }
        show();
      }
      return view.runs;
    },
  });
  easel.wake();
  return {
    set(next) {
      if (!next.runs || !view.runs || next.way !== view.way) time = next.time;
      view = next;
      show();
      easel.wake();
    },
    dispose: () => easel.dispose(),
  };
}
