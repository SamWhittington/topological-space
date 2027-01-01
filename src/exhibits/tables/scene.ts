import { BoxGeometry, Scene as Space, SphereGeometry } from 'three/webgpu';
import { type Label, Labels } from '../../engines/labels';
import { studio } from '../../engines/studio';
import { swarm, type Triple } from '../../engines/swarm';
import type { Scene } from '../../shell/Canvas';
import { calm } from '../../shell/motion';
import { agree, type Cell, MOST, pairs, unfolded } from './model';

export interface View {
  d: number;
  /** From 0, the cube, to 1, the matrix. */
  open: number;
  who: number;
}

export const PEOPLE = ['Alice', 'Bob', 'Carol'] as const;
const WHITE: Triple = [1, 0.93, 0.8];
/** For the three wires, by who stands aside. */
const WIRES: Triple[] = [
  [1, 0.5, 0.1],
  [1, 0.14, 0.34],
  [0.15, 0.48, 1],
];
/** Where the two tables stand. */
const PLACES = [-1.35, 1.35];
const EDGE: Triple = [0.35, 0.45, 0.7];

export async function enter(host: HTMLElement, view: View): Promise<Scene<View>> {
  const scene = new Space();
  const beads = swarm(new SphereGeometry(1, 20, 14), 4 * MOST, calm);
  const bars = swarm(new BoxGeometry(1, 1, 1), 24 + 2 * MOST, calm);
  scene.add(beads.mesh, bars.mesh);
  const labels = new Labels(host);

  function show() {
    const { d, open, who } = view;
    const tables = [
      agree(d).map((cell) => ({ cell, colour: WHITE })),
      pairs(d).map(({ cell, aside }) => ({ cell, colour: WIRES[aside] })),
    ];
    const t = open * open * (3 - 2 * open);
    const spot = (x: number, n: number) => -1 + (2 * x + 1) / n;
    const mix = (a: number, b: number) => a + (b - a) * t;
    let [n, m] = [0, 0];
    tables.forEach((table, side) => {
      const middle = PLACES[side];
      const { columns, place } = unfolded(
        table.map(({ cell }) => cell),
        who,
      );
      for (const { cell, colour } of table) {
        const { row, column } = place(cell);
        const [x, y, z] = at(cell, d, spot);
        const size = mix(Math.min(0.13, 0.6 / d), Math.min(0.11, 0.95 / columns));
        beads.put(
          n++,
          [middle + mix(x, spot(column, columns)), mix(y, -spot(row, d)), mix(z, 0)],
          [size, size, size],
          colour,
          0.8,
        );
      }
      // The edges of the cube, of which the front folds away.
      const deep = mix(1, 0.02);
      for (const a of [-1, 1])
        for (const b of [-1, 1]) {
          bars.put(m++, [middle, a, b * deep], [2, 0.008, 0.008], EDGE, 0.35);
          bars.put(m++, [middle + a, 0, b * deep], [0.008, 2, 0.008], EDGE, 0.35);
          bars.put(m++, [middle + a, b, 0], [0.008, 0.008, 2 * deep], EDGE, 0.35);
        }
      // Rows that are in use count the rank, as every column has one entry only.
      for (let row = 0; row < d; row++)
        bars.put(
          m++,
          [middle - 1.09, -spot(row, d), 0],
          [0.07 * t, (1.5 * t) / d, 0.02 * t],
          [0.3, 1, 0.55],
          0.9 * t,
        );
    });
    beads.keep(n);
    bars.keep(m);

    const words: Label[] = [
      { text: 'all three agree', at: [PLACES[0], 1.28, 0] },
      { text: 'two agree, one shows the first value', at: [PLACES[1], 1.28, 0] },
    ];
    if (open > 0.6) {
      const others = PEOPLE.filter((_, x) => x !== who).join(' and ');
      for (const x of PLACES) {
        words.push({
          text: `${PEOPLE[who]}: ${d} rows in use`,
          at: [x - 0.45, -1.16, 0],
          colour: '#7be3a0',
        });
        words.push({ text: `columns: ${others}`, at: [x + 0.5, -1.16, 0], colour: '#8f98ab' });
      }
    }
    labels.set(words);
  }
  /** Alice's value runs to the right, Bob's upwards and Carol's towards the eye. */
  const at = ([a, b, c]: Cell, d: number, spot: (x: number, n: number) => number): Triple => [
    spot(a, d),
    spot(b, d),
    spot(c, d),
  ];
  show();

  const easel = await studio(host, {
    scene,
    from: [0.6, 1.7, 7.4],
    at: [0.62, -0.42, 0],
    field: 38,
    reach: [2.5, 16],
    glow: 0.32,
    labels,
    advance: (seconds) => [beads, bars].map((s) => s.advance(seconds)).some(Boolean),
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
