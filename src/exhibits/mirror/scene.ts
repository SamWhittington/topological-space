/** Fireworks in anti-de Sitter space, over and over. */
import { studio } from '../../engines/studio';
import type { Scene } from '../../shell/Canvas';
import { look } from './look';
import { seldom } from '../../shell/motion';

export interface View {
  time: number;
  /** Whether time runs. */
  runs: boolean;
  off: number;
  honeycomb: boolean;
}

export const ROUND = 2 * Math.PI;
const PACE = 0.62;

export async function enter(
  host: HTMLElement,
  view: View,
  passed: (time: number) => void,
): Promise<Scene<View>> {
  const { scene, ...values } = look();
  let { time } = view;
  const report = seldom(passed);
  const show = () => {
    values.time.value = time;
    values.off.value = view.off;
    values.honey.value = view.honeycomb ? 1 : 0;
  };
  show();
  const easel = await studio(host, {
    scene,
    from: [1.25, 0.75, 2.55],
    field: 38,
    reach: [0.35, 6],
    glow: 0.3,
    turns: true,
    advance(seconds) {
      if (view.runs) {
        time = (time + PACE * seconds) % ROUND;
        report(time);
      }
      show();
      return view.runs;
    },
  });
  easel.wake();
  return {
    set(next) {
      if (!next.runs || !view.runs) time = next.time;
      view = next;
      easel.wake();
    },
    dispose: () => easel.dispose(),
  };
}
