import { studio } from '../../engines/studio';
import type { Scene } from '../../shell/Canvas';
import { look } from './look';
import { frame, phaseAt } from './model';

export interface View {
  /** From -1, a sphere, to 1, the sphere inside out. */
  time: number;
  /** Whether it goes to and fro by itself. */
  runs: boolean;
  symmetry: number;
  cut: number;
  ribbons: boolean;
}

/** Seconds from one end to the other. */
const LENGTH = 16;
/** Seconds that it rests at either end, and between two reports to the page. */
const REST = 1.2;
const REPORT = 0.1;

export async function enter(
  host: HTMLElement,
  view: View,
  went: (time: number) => void,
): Promise<Scene<View>> {
  const { scene, set, cut, ribbons, both } = look();
  let { time } = view;
  let [way, rest, told] = [1, 0, 0];
  const show = () => {
    set(view.symmetry, phaseAt(time), frame(view.symmetry, time));
    cut.value = view.cut;
    ribbons.value = view.ribbons ? 1 : 0;
    both.value = view.symmetry === 3 ? Math.max(0, 1 - Math.abs(time) / 0.05) : 0;
  };
  show();
  const easel = await studio(host, {
    scene,
    from: [2.1, 1.5, 2.9],
    field: 34,
    reach: [0.3, 8],
    glow: 0.12,
    turns: true,
    advance(seconds) {
      if (view.runs) {
        if (rest > 0) rest -= seconds;
        else time += (way * 2 * seconds) / LENGTH;
        if (Math.abs(time) >= 1) {
          time = Math.sign(time);
          if (Math.sign(time) === way) [way, rest] = [-way, REST];
        }
        told += seconds;
        if (told > REPORT) {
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
      if (!next.runs || !view.runs) time = next.time;
      view = next;
      show();
      easel.wake();
    },
    dispose: () => easel.dispose(),
  };
}
