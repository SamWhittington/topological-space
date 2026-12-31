import { studio } from '../../engines/studio';
import type { Scene } from '../../shell/Canvas';
import { look } from './look';

export interface View {
  degree: number;
  /** How far the hidden dimension is turned into the picture. */
  turn: number;
  runs: boolean;
  glass: boolean;
}

/** Radians in a second. */
const PACE = 0.35;
const REPORT = 0.1;

export async function enter(
  host: HTMLElement,
  view: View,
  turned: (turn: number) => void,
): Promise<Scene<View>> {
  const { scene, set } = look();
  let angle = view.turn;
  let told = 0;
  const show = () => set(view.degree, angle, view.glass);
  show();
  const easel = await studio(host, {
    scene,
    from: [2.7, 2, 4.2],
    field: 40,
    reach: [0.4, 12],
    glow: 0.28,
    turns: true,
    advance(seconds) {
      if (view.runs) {
        angle = (angle + PACE * seconds) % (2 * Math.PI);
        told += seconds;
        if (told > REPORT) {
          told = 0;
          turned(angle);
        }
        show();
      }
      return view.runs;
    },
  });
  easel.wake();
  return {
    set(next) {
      if (!next.runs || !view.runs) angle = next.turn;
      view = next;
      show();
      easel.wake();
    },
    dispose: () => easel.dispose(),
  };
}
