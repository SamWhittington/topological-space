import { studio } from '../../engines/studio';
import type { Scene } from '../../shell/Canvas';
import { look } from './look';
import { FAMILIES, family, type Family } from './model';

export interface View {
  family: Family;
  p: number;
  q: number;
  turn: number;
  /** Whether the 3-sphere turns by itself. */
  runs: boolean;
  magnet: boolean;
}

export const FAMILY_IDS = Object.keys(FAMILIES) as Family[];
export const COUNT = 200;
/** Radians in a second. */
const PACE = 0.22;
/** Seconds between two reports to the page. */
const REPORT = 0.1;

export async function enter(
  host: HTMLElement,
  view: View,
  turned: (turn: number) => void,
): Promise<Scene<View>> {
  const { scene, windings, turn, show, fibres, magnet } = look();
  let angle = view.turn;
  let told = 0;
  const set = () => {
    // Torus knots are long: fewer of them fill the same space.
    show(family(view.family, Math.round((view.magnet ? 24 : COUNT) / Math.sqrt(view.p * view.q))));
    windings.p.value = view.p;
    windings.q.value = view.q;
    magnet.visible = view.magnet;
    fibres.visible = true;
  };
  set();
  const easel = await studio(host, {
    scene,
    from: [1.9, 2.5, 3.6],
    field: 40,
    reach: [0.3, 12],
    glow: 0.16,
    turns: true,
    advance(seconds) {
      if (view.runs) {
        angle = (angle + PACE * seconds) % (2 * Math.PI);
        told += seconds;
        if (told > REPORT) {
          told = 0;
          turned(angle);
        }
      }
      turn.value = view.magnet ? 0 : angle;
      return view.runs;
    },
  });
  easel.wake();
  return {
    set(next) {
      if (!next.runs || !view.runs) angle = next.turn;
      view = next;
      set();
      easel.wake();
    },
    dispose: () => easel.dispose(),
  };
}
