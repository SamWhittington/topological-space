/** The idea of the proof as a picture: a mark in a long row, one who knows its place, and two who guess. */
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { BoxGeometry, Scene as Space, SphereGeometry } from 'three/webgpu';
import { bar, floor, type Spot } from '../../engines/floor';
import { type Label, Labels } from '../../engines/labels';
import { studio } from '../../engines/studio';
import { swarm, type Triple } from '../../engines/swarm';
import type { Scene } from '../../shell/Canvas';
import { calm } from '../../shell/motion';
import { FIXED, gain } from './model';

export interface View {
  /** How far Carol stands from the line between Alice and Bob, who stand 2 apart. */
  away: number;
  /** The logarithm of the number of places in the row. */
  bits: number;
}

const GOLD: Triple = [1, 0.5, 0.1];
const WHITE: Triple = [1, 0.95, 0.85];
const GREEN: Triple = [0.3, 1, 0.55];
const DIM: Triple = [0.24, 0.3, 0.44];
/** Of the plane in the picture, of a bit in the columns, and the height at which these end. */
const [SCALE, TALL, TOP] = [0.9, 0.27, 2];
const ROW = 23;
const MARK = 14;

export async function enter(host: HTMLElement, view: View): Promise<Scene<View>> {
  const scene = new Space();
  const people = swarm(new SphereGeometry(1, 24, 16), 3, calm);
  const rods = swarm(new BoxGeometry(1, 1, 1), 4, calm);
  const boxes = swarm(new RoundedBoxGeometry(1, 1, 1, 3, 0.1), ROW + 2, calm);
  scene.add(floor(2.15), people.mesh, rods.mesh, boxes.mesh);
  const labels = new Labels(host);

  function show() {
    const { away, bits } = view;
    const shift = -0.55;
    const [alice, bob, carol]: Spot[] = [
      [shift - SCALE, -0.45],
      [shift + SCALE, -0.45],
      [shift, -0.45 + SCALE * away],
    ];
    [alice, bob, carol].forEach(([x, y], i) =>
      people.put(i, [x, 0.08, -y], [0.08, 0.08, 0.08], i > 1 ? GOLD : WHITE, 0.9),
    );
    people.keep(3);
    let n = 0;
    const rod = (a: Spot, b: Spot, colour: Triple, thick: number) => {
      const [at, size, turn] = bar(a, b, 0.05, thick);
      rods.put(n++, at, size, colour, 0.9, turn);
    };
    rod(alice, bob, WHITE, 0.035);
    rod(alice, carol, GREEN, 0.02);
    rod(bob, carol, GREEN, 0.02);
    // The row with its mark, of which Carol alone knows the place.
    const place = (i: number): Spot => [-1.5 + (2.2 * i) / (ROW - 1), 1.45];
    for (let i = 0; i < ROW; i++) {
      const [x, y] = place(i);
      const here = i === MARK;
      boxes.put(i, [x, 0.07, -y], [0.085, 0.14, 0.085], here ? GOLD : DIM, here ? 1.6 : 0.2);
    }
    rod(carol, place(MARK), GOLD, 0.01);
    rods.keep(n);

    const worth = gain(away) * bits;
    const column = (i: number, x: number, high: number, colour: Triple) => {
      const long = Math.min(TOP, Math.max(0.01, TALL * high));
      boxes.put(i, [x, long / 2, 0.35], [0.26, long, 0.26], colour, 0.7);
      return long;
    };
    const fixed = column(ROW, 1.1, FIXED, GOLD);
    const grown = column(ROW + 1, 1.6, worth, GREEN);
    boxes.keep(ROW + 2);
    const words: Label[] = [
      { text: 'Alice', at: [alice[0], 0.3, -alice[1]] },
      { text: 'Bob', at: [bob[0], 0.3, -bob[1]] },
      { text: 'Carol knows', at: [carol[0], 0.32, -carol[1]], colour: '#ffb050' },
      { text: 'at most', at: [1.1, fixed + 0.15, 0.35], colour: '#ffb050' },
      { text: 'at least', at: [1.6, grown + 0.15, 0.35], colour: '#7be3a0' },
    ];
    labels.set(words);
  }
  show();

  const easel = await studio(host, {
    scene,
    from: [0.55, 3.7, 5.9],
    at: [0.72, 0.1, 0.25],
    field: 36,
    reach: [2, 14],
    glow: 0.3,
    labels,
    advance: (seconds) => [people, rods, boxes].map((s) => s.advance(seconds)).some(Boolean),
  });
  easel.wake();
  return {
    set(next) {
      view = next;
      show();
      easel.wake();
    },
    dispose: () => easel.dispose(),
  };
}
