/** Three people on a triangle, and beside it the same three distances on a tripod. */
import { BoxGeometry, Scene as Space, SphereGeometry } from 'three/webgpu';
import { bar, floor, type Spot } from '../../engines/floor';
import { type Label, Labels } from '../../engines/labels';
import { studio } from '../../engines/studio';
import { swarm, type Triple } from '../../engines/swarm';
import type { Scene } from '../../shell/Canvas';
import { calm } from '../../shell/motion';
import { arms, sides } from './model';

export interface View {
  /** Where Carol stands, from the middle between Alice and Bob. */
  x: number;
  y: number;
}

const SCALE = 0.62;
/** The middles of the two floors, and where on the first the middle between Alice and Bob lies. */
const [PLANE, TRIPOD]: Spot[] = [
  [-1.3, 0],
  [1.3, 0],
];
const LOW = -0.55;
const WHITE: Triple = [1, 0.95, 0.85];
const GREEN: Triple = [0.3, 1, 0.55];
const NAMES = ['Alice', 'Bob', 'Carol'];
/** The directions of the arms: Alice to the left, Bob to the right, Carol away from the eye. */
const WAYS = [7, 11, 3].map((sixth) => (sixth * Math.PI) / 6);

export async function enter(host: HTMLElement, view: View): Promise<Scene<View>> {
  const scene = new Space();
  const people = swarm(new SphereGeometry(1, 24, 16), 7, calm);
  const rods = swarm(new BoxGeometry(1, 1, 1), 6, calm);
  scene.add(floor(1.24, PLANE), floor(1.24, TRIPOD), people.mesh, rods.mesh);
  const labels = new Labels(host);

  function show() {
    const { x, y } = view;
    const words: Label[] = [
      { text: 'in the plane', at: [PLANE[0], 0.05, 1.45], colour: '#8f98ab' },
      { text: 'on a tripod', at: [TRIPOD[0], 0.05, 1.45], colour: '#8f98ab' },
    ];
    let [n, m] = [0, 0];
    const person = ([a, b]: Spot, name: string) => {
      people.put(n++, [a, 0.07, -b], [0.07, 0.07, 0.07], WHITE, 0.9);
      words.push({ text: name, at: [a, 0.27, -b] });
    };
    const rod = (
      from: Spot,
      to: Spot,
      colour: Triple,
      length: number,
      tint: string,
      centre: Spot,
    ) => {
      const [at, size, turn] = bar(from, to, 0.05, 0.026);
      rods.put(m++, at, size, colour, 0.9, turn);
      // Beside the bar, on the side away from the middle of its floor.
      const out = Math.hypot(at[0] - centre[0], at[2] + centre[1]) || 1;
      // On a narrow screen they would cover one another; the dial has the sums.
      if (host.clientWidth < host.clientHeight) return;
      words.push({
        text: length.toFixed(2),
        at: [
          at[0] + (0.2 * (at[0] - centre[0])) / out,
          0.1,
          at[2] + (0.17 * (at[2] + centre[1])) / out,
        ],
        colour: tint,
      });
    };
    const corners = [
      [-1, 0],
      [1, 0],
      [x, y],
    ].map(([a, b]): Spot => [PLANE[0] + SCALE * a, PLANE[1] + LOW + SCALE * b]);
    corners.forEach((p, i) => person(p, NAMES[i]));
    const middle: Spot = [
      (corners[0][0] + corners[1][0] + corners[2][0]) / 3,
      (corners[0][1] + corners[1][1] + corners[2][1]) / 3,
    ];
    const { aliceBob, carolAlice, carolBob } = sides(x, y);
    rod(corners[0], corners[1], WHITE, aliceBob, '#e8ebf1', middle);
    rod(corners[1], corners[2], WHITE, carolBob, '#e8ebf1', middle);
    rod(corners[2], corners[0], WHITE, carolAlice, '#e8ebf1', middle);

    people.put(n++, [TRIPOD[0], 0.05, -TRIPOD[1]], [0.035, 0.035, 0.035], GREEN, 0.9);
    arms(x, y).forEach((long, i) => {
      const tip: Spot = [
        TRIPOD[0] + SCALE * long * Math.cos(WAYS[i]),
        TRIPOD[1] + SCALE * long * Math.sin(WAYS[i]),
      ];
      // Seen from the next tip, so that the number stands beside the arm.
      const beside = WAYS[i] + Math.PI / 2;
      const from: Spot = [
        (TRIPOD[0] + tip[0]) / 2 + Math.cos(beside),
        (TRIPOD[1] + tip[1]) / 2 + Math.sin(beside),
      ];
      rod(TRIPOD, tip, GREEN, long, '#7be3a0', from);
      person(tip, NAMES[i]);
    });
    people.keep(n);
    rods.keep(m);
    labels.set(words);
  }
  show();

  const easel = await studio(host, {
    scene,
    from: [0.95, 4.7, 5.6],
    at: [0.95, -0.3, 0.4],
    field: 36,
    reach: [2.5, 14],
    glow: 0.3,
    labels,
    advance: (seconds) => [people, rods].map((s) => s.advance(seconds)).some(Boolean),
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
