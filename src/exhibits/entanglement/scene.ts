import { studio } from '../../engines/studio';
import type { Scene } from '../../shell/Canvas';
import { look } from './look';
import { JUMP, waist } from './model';

export interface View {
  distance: number;
  /** How far both regions are moved along the line through them. */
  along: number;
  runs: boolean;
}

export const [NEAREST, FARTHEST] = [0.25, 1.4];
/** Seconds for a way there and back, and in which a film snaps. */
const LENGTH = 16;
const SNAP = 0.35;
const REPORT = 0.1;

export async function enter(
  host: HTMLElement,
  view: View,
  went: (distance: number) => void,
): Promise<Scene<View>> {
  const { scene, set } = look();
  const middle = (NEAREST + FARTHEST) / 2;
  const half = (FARTHEST - NEAREST) / 2;
  let { distance } = view;
  /** Where it is on its way, which begins at the distance given. */
  let phase = Math.asin(Math.max(-1, Math.min(1, (distance - middle) / half)));
  let share = distance < JUMP ? 1 : 0;
  let told = 0;
  const show = () => {
    const flash = 4 * share * (1 - share);
    set(distance, view.along, waist(distance), share, flash, view.runs);
  };
  show();
  const easel = await studio(host, {
    scene,
    from: [1.5, 1.5, 4.1],
    at: [-0.1, -0.12, 0],
    field: 36,
    reach: [1.2, 8],
    glow: 0.3,
    turns: false,
    advance(seconds) {
      if (view.runs) {
        phase += (2 * Math.PI * seconds) / LENGTH;
        distance = middle + half * Math.sin(phase);
        if ((told += seconds) > REPORT) {
          told = 0;
          went(distance);
        }
      }
      const goal = distance < JUMP ? 1 : 0;
      const snaps = share !== goal;
      if (snaps)
        share = goal ? Math.min(1, share + seconds / SNAP) : Math.max(0, share - seconds / SNAP);
      show();
      return view.runs || snaps;
    },
  });
  easel.wake();
  return {
    set(next) {
      if (!next.runs || !view.runs) {
        distance = next.distance;
        phase = Math.asin(Math.max(-1, Math.min(1, (distance - middle) / half)));
      }
      view = next;
      easel.wake();
    },
    dispose: () => easel.dispose(),
  };
}
