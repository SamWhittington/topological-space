import { studio } from '../../engines/studio';
import type { Scene } from '../../shell/Canvas';
import { look } from './look';
import { WAVES } from './model';

export interface View {
  /** How many sets of waves are laid; a part of one is laid to a part of its height. */
  steps: number;
  runs: boolean;
}

/** Seconds for a set of waves to rise, and of rest after each. */
const RISE = 3.5;
const REST = 2.2;
const REPORT = 0.1;
const MOST = WAVES.length;

export async function enter(
  host: HTMLElement,
  view: View,
  rose: (steps: number) => void,
): Promise<Scene<View>> {
  const { scene, set } = look();
  let { steps } = view;
  let [way, rest, told] = [1, REST, 0];
  set(steps);
  const easel = await studio(host, {
    scene,
    from: [1.1, 1.7, 2.7],
    at: [-0.12, -0.12, 0],
    field: 38,
    reach: [1.25, 7],
    glow: 0.12,
    turns: true,
    advance(seconds) {
      if (view.runs) {
        if ((rest -= seconds) < 0) {
          const next = steps + (way * seconds) / RISE;
          const whole = way > 0 ? Math.floor(steps) + 1 : Math.ceil(steps) - 1;
          if ((next - whole) * way >= 0) {
            [steps, rest] = [Math.min(MOST, Math.max(0, whole)), REST];
            if (steps === 0 || steps === MOST) way = steps ? -1 : 1;
          } else steps = next;
          set(steps);
        }
        if ((told += seconds) > REPORT) {
          told = 0;
          rose(steps);
        }
      }
      return view.runs;
    },
  });
  easel.wake();
  return {
    set(next) {
      if (!next.runs || !view.runs) ({ steps } = next);
      view = next;
      set(steps);
      easel.wake();
    },
    dispose: () => easel.dispose(),
  };
}
