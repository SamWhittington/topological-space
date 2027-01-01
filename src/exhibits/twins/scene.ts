import { studio } from '../../engines/studio';
import type { Scene } from '../../shell/Canvas';
import { look } from './look';

export interface View {
  /** The number e: how much the twins differ. */
  part: number;
  /** Of the lights, in rounds along the torus. */
  time: number;
  runs: boolean;
}

/** Of a round in a second. */
const PACE = 0.05;
const REPORT = 0.15;

export interface News {
  time: number;
  /** How far the lights are apart in a straight line, on either twin. */
  apart: [number, number];
}

export async function enter(
  host: HTMLElement,
  view: View,
  tell: (news: News) => void,
): Promise<Scene<View>> {
  const { scene, set, light } = look();
  let { time } = view;
  let told = 0;
  const show = () => tell({ time, apart: light(time) });
  set(view.part);
  show();
  const easel = await studio(host, {
    scene,
    from: [0.5, 1.5, 4.9],
    at: [0, -0.14, 0],
    field: 34,
    reach: [1.2, 9],
    glow: 0.25,
    advance(seconds) {
      if (view.runs) {
        time = (time + PACE * seconds) % 4;
        const apart = light(time);
        if ((told += seconds) > REPORT) {
          told = 0;
          tell({ time, apart });
        }
      }
      return view.runs;
    },
  });
  easel.wake();
  return {
    set(next) {
      if (!next.runs || !view.runs) ({ time } = next);
      if (next.part !== view.part) set(next.part);
      view = next;
      show();
      easel.wake();
    },
    dispose: () => easel.dispose(),
  };
}
