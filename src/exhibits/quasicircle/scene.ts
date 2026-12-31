import { studio } from '../../engines/studio';
import type { Scene } from '../../shell/Canvas';
import { look } from './look';
import { generators, limit, ROUND } from './model';

export interface View {
  /** From 0, a round circle, to 1, the gasket. */
  bend: number;
  runs: boolean;
  sheet: boolean;
}

/** The trace of both generators. */
export const traceAt = (bend: number) => ROUND - (ROUND - 2) * bend;

/** Seconds from one end to the other, and of rest there. */
const LENGTH = 11;
const REST = 2.5;
const REPORT = 0.1;
/** The largest gap in the thread, and the smallest triangle of the sheet. */
const [FINE, COARSE] = [0.005, 0.06];

export async function enter(
  host: HTMLElement,
  view: View,
  bent: (bend: number) => void,
): Promise<Scene<View>> {
  const { scene, show } = look();
  let { bend } = view;
  let [way, rest, told] = [1, REST, 0];
  const put = () => show(limit(generators(traceAt(bend)), FINE, COARSE), view.sheet);
  put();
  const easel = await studio(host, {
    scene,
    from: [1.5, 1.7, 2.6],
    field: 36,
    reach: [1.05, 7],
    glow: 0.35,
    turns: true,
    advance(seconds) {
      if (view.runs) {
        if ((rest -= seconds) < 0) {
          bend += (way * seconds) / LENGTH;
          if (bend <= 0 || bend >= 1) {
            bend = Math.min(1, Math.max(0, bend));
            [way, rest] = [-way, REST];
          }
          put();
        }
        if ((told += seconds) > REPORT) {
          told = 0;
          bent(bend);
        }
      }
      return view.runs;
    },
  });
  easel.wake();
  return {
    set(next) {
      if (!next.runs || !view.runs) bend = next.bend;
      view = next;
      put();
      easel.wake();
    },
    dispose: () => easel.dispose(),
  };
}
