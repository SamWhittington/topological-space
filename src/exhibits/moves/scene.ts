import { studio } from '../../engines/studio';
import type { Scene } from '../../shell/Canvas';
import { look } from './look';
import { CHANGES } from './model';

export interface View {
  /** How many changes have been made; a part of one is under way. */
  time: number;
  runs: boolean;
}

/** Seconds for a change, and of rest before the next and at the end. */
const LENGTH = 4;
const REST = 1.1;
const REPORT = 0.1;
const MOST = CHANGES.length;

export async function enter(
  host: HTMLElement,
  view: View,
  went: (time: number) => void,
): Promise<Scene<View>> {
  const { scene, set } = look();
  let { time } = view;
  let [rest, told] = [2 * REST, 0];
  set(time);
  const easel = await studio(host, {
    scene,
    from: [0.35, 3.3, 2.5],
    at: [-0.12, -0.1, 0.05],
    field: 36,
    reach: [0.7, 8],
    glow: 0.3,
    advance(seconds) {
      if (view.runs) {
        if ((rest -= seconds) < 0) {
          const next = time + seconds / LENGTH;
          if (time >= MOST) [time, rest] = [0, 2 * REST];
          else if (Math.floor(next) > Math.floor(time))
            [time, rest] = [Math.floor(next), next >= MOST ? 4 * REST : REST];
          else time = next;
          set(time);
        }
        if ((told += seconds) > REPORT) {
          told = 0;
          went(time);
        }
      }
      return view.runs;
    },
  });
  easel.wake();
  return {
    set(next) {
      if (!next.runs || !view.runs) ({ time } = next);
      view = next;
      set(time);
      easel.wake();
    },
    dispose: () => easel.dispose(),
  };
}
