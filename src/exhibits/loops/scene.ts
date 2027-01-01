import { studio } from '../../engines/studio';
import type { Scene } from '../../shell/Canvas';
import { look } from './look';
import { loops } from './model';
import { seldom } from '../../shell/motion';

export interface View {
  belt: number;
  twist: number;
  /** The number of a loop that is shown alone, or -1. */
  only: number;
  runs: boolean;
}

export const LOOPS = loops(8);
/** In turns. A whole turn gives the same torus again, so half a turn either way leads through all. */
export const MOST_TWIST = 0.5;
/** Lengths in a second for the lights, and turns for the twist. */
const PACE = 0.9;
const TWIST = 0.05;

export async function enter(
  host: HTMLElement,
  view: View,
  twisted: (twist: number) => void,
): Promise<Scene<View>> {
  const { scene, set, time, only } = look(LOOPS);
  let { twist } = view;
  let way = 1;
  const report = seldom(twisted);
  set(view.belt, twist * view.belt);
  only.value = view.only;
  time.value = 1.3;
  const easel = await studio(host, {
    scene,
    from: [0.35, 3.1, 2.1],
    at: [-0.12, -0.15, 0],
    field: 38,
    reach: [0.5, 7],
    glow: 0.3,
    advance(seconds) {
      if (view.runs) {
        time.value += PACE * seconds;
        twist += way * TWIST * seconds;
        if (Math.abs(twist) > MOST_TWIST) [twist, way] = [Math.sign(twist) * MOST_TWIST, -way];
        set(view.belt, twist * view.belt);
        report(twist);
      }
      return view.runs;
    },
  });
  easel.wake();
  return {
    set(next) {
      if (!next.runs || !view.runs) ({ twist } = next);
      view = next;
      only.value = view.only;
      set(view.belt, twist * view.belt);
      easel.wake();
    },
    dispose: () => easel.dispose(),
  };
}
