import { studio } from '../../engines/studio';
import type { Scene } from '../../shell/Canvas';
import { look } from './look';

export interface View {
  /** From -1, where the 3-sphere is open, to 1, where the 2-sphere is. */
  dial: number;
  runs: boolean;
}

/** Seconds from one end to the other, and of rest there. */
const LENGTH = 9;
const REST = 1.6;
const REPORT = 0.1;

export async function enter(
  host: HTMLElement,
  view: View,
  went: (dial: number) => void,
): Promise<Scene<View>> {
  const { scene, set } = look();
  let { dial } = view;
  let [way, rest, told] = [1, REST, 0];
  set(dial);
  const easel = await studio(host, {
    scene,
    from: [2, 1.5, 3.6],
    at: [-0.12, -0.1, 0],
    field: 40,
    reach: [0.5, 9],
    glow: 0.4,
    turns: true,
    advance(seconds) {
      if (view.runs) {
        if ((rest -= seconds) < 0) {
          dial += (2 * way * seconds) / LENGTH;
          if (Math.abs(dial) >= 1) [dial, way, rest] = [Math.sign(dial), -Math.sign(dial), REST];
          set(dial);
        }
        if ((told += seconds) > REPORT) {
          told = 0;
          went(dial);
        }
      }
      return view.runs;
    },
  });
  easel.wake();
  return {
    set(next) {
      if (!next.runs || !view.runs) ({ dial } = next);
      view = next;
      set(dial);
      easel.wake();
    },
    dispose: () => easel.dispose(),
  };
}
