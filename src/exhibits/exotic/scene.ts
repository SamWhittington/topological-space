import { Scene as Stage } from 'three/webgpu';
import { studio } from '../../engines/studio';
import type { Scene } from '../../shell/Canvas';
import { doors } from './doors';
import { STOPS } from './model';
import { piece } from './piece';
import { torus } from './torus';

export type Part = 'piece' | 'doors' | 'torus';
export interface View {
  part: Part;
  /** Of the fourth dimension, in radians; the number of the stop; and the share of the last turn. */
  turn: number;
  stop: number;
  share: number;
  runs: boolean;
}

/** Radians in a second; seconds at a stop; seconds for the turn of the torus, and of rest at its ends. */
const PACE = 0.3;
const STAY = 4.5;
const LENGTH = 8;
const REST = 2;
const REPORT = 0.1;

export async function enter(
  host: HTMLElement,
  view: View,
  tell: (news: Partial<Pick<View, 'turn' | 'stop' | 'share'>>) => void,
): Promise<Scene<View>> {
  const scene = new Stage();
  const parts = { piece: piece(), doors: doors(), torus: torus() };
  for (const { group } of Object.values(parts)) scene.add(group);
  let { turn, stop, share } = view;
  let [way, rest, stayed, told, time] = [1, REST, 0, 0, 0.55];

  const show = () => {
    for (const [name, { group }] of Object.entries(parts)) group.visible = name === view.part;
    parts.piece.turn.value = turn;
    parts.torus.set(share);
  };
  const steps: Record<Part, (seconds: number) => void> = {
    piece(seconds) {
      turn = (turn + PACE * seconds) % (2 * Math.PI);
    },
    doors(seconds) {
      time = (time + seconds / 2.2) % 1;
      if ((stayed += seconds) > STAY) {
        stop = (stop + 1) % STOPS;
        stayed = 0;
        parts.doors.set(stop);
      }
    },
    torus(seconds) {
      if ((rest -= seconds) > 0) return;
      share += (way * seconds) / LENGTH;
      if (share <= 0 || share >= 1) {
        share = Math.min(1, Math.max(0, share));
        [way, rest] = [-way, REST];
      }
    },
  };
  show();
  parts.doors.set(stop);
  const easel = await studio(host, {
    scene,
    from: [1.7, 1.5, 3.3],
    at: [-0.1, -0.08, 0],
    field: 38,
    reach: [0.8, 9],
    glow: 0.35,
    turns: true,
    advance(seconds) {
      if (view.runs) {
        steps[view.part](seconds);
        parts.doors.time.value = time;
        if ((told += seconds) > REPORT) {
          told = 0;
          tell({ turn, stop, share });
        }
        show();
      }
      return view.runs;
    },
  });
  parts.doors.time.value = time;
  easel.wake();
  return {
    set(next) {
      if (!next.runs || !view.runs) ({ turn, share } = next);
      if (next.stop !== stop && (!next.runs || !view.runs)) {
        ({ stop } = next);
        stayed = 0;
        parts.doors.set(stop);
      }
      view = next;
      show();
      easel.wake();
    },
    dispose: () => easel.dispose(),
  };
}
