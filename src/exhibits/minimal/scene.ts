import { studio } from '../../engines/studio';
import type { Scene } from '../../shell/Canvas';
import { look } from './look';
import type { FamilyId } from './model';
import { GYROID } from './schwarz';

export interface View {
  family: FamilyId;
  /** Radians, from 0 to a quarter turn. */
  turn: number;
  runs: boolean;
  soap: boolean;
}

const QUARTER = Math.PI / 2;
/** Where each family has a surface with a name. There the bending rests. */
export const NAMED: Record<FamilyId, [turn: number, name: string][]> = {
  catenoid: [
    [0, 'Catenoid'],
    [QUARTER, 'Helicoid'],
  ],
  schwarz: [
    [0, 'Schwarz’s P'],
    [GYROID, 'The gyroid'],
    [QUARTER, 'Schwarz’s D'],
  ],
  costa: [[0, 'Costa’s surface']],
};

/** Radians in a second, and seconds of rest. */
const PACE = 0.3;
const REST = 2.4;
const REPORT = 0.1;

export async function enter(
  host: HTMLElement,
  view: View,
  turned: (turn: number) => void,
): Promise<Scene<View>> {
  const { scene, set } = look();
  let { turn } = view;
  let [way, rest, told] = [1, REST, 0];
  const show = () => set(view.family, turn, view.soap, view.runs);

  function bend(seconds: number) {
    if ((rest -= seconds) > 0) return;
    const last = turn;
    turn += way * PACE * seconds;
    const stop = NAMED[view.family].find(([at]) => (last - at) * (turn - at) < 0);
    if (stop) [turn, rest] = [stop[0], REST];
    if (turn <= 0 || turn >= QUARTER) {
      turn = Math.min(QUARTER, Math.max(0, turn));
      [way, rest] = [turn ? -1 : 1, REST];
    }
  }
  show();
  const easel = await studio(host, {
    scene,
    from: [2.3, 1.5, 3.6],
    field: 36,
    reach: [0.15, 9],
    glow: 0.22,
    turns: true,
    advance(seconds) {
      if (view.runs) {
        bend(seconds);
        told += seconds;
        if (told > REPORT) {
          told = 0;
          turned(turn);
        }
        show();
      }
      return view.runs;
    },
  });
  easel.wake();
  return {
    set(next) {
      if (!next.runs || !view.runs || next.family !== view.family) turn = next.turn;
      view = next;
      show();
      easel.wake();
    },
    dispose: () => easel.dispose(),
  };
}
