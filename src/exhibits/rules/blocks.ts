/** Two shared words as tables, each with its beads on the diagonal of a cube, and what they make together. */
import { BoxGeometry, Scene as Space, SphereGeometry } from 'three/webgpu';
import { type Label, Labels } from '../../engines/labels';
import { studio } from '../../engines/studio';
import { swarm, type Triple } from '../../engines/swarm';
import type { Scene } from '../../shell/Canvas';
import { calm } from '../../shell/motion';
import { SIZES } from './model';

export interface View {
  a: number;
  b: number;
  both: boolean;
}

const MOST = SIZES[1];
const GOLD: Triple = [1, 0.5, 0.1];
const BLUE: Triple = [0.15, 0.48, 1];
const EDGE: Triple = [0.35, 0.45, 0.7];
/** Middle and half the side of the cubes: the two words, and both together. */
const FIRST = { at: [-1.95, 0.52, 0] as Triple, half: 0.42 };
const SECOND = { at: [-1.95, -0.52, 0] as Triple, half: 0.42 };
const LARGE = { at: [0.45, 0, 0] as Triple, half: 1 };

export async function enter(host: HTMLElement, view: View): Promise<Scene<View>> {
  const scene = new Space();
  const beads = swarm(new SphereGeometry(1, 20, 14), 2 * MOST + MOST ** 2, calm);
  const bars = swarm(new BoxGeometry(1, 1, 1), 12 * (3 + MOST), calm);
  scene.add(beads.mesh, bars.mesh);
  const labels = new Labels(host);

  function show() {
    const { a, b, both } = view;
    let [n, m] = [0, 0];
    const frame = (
      [x, y, z]: Triple,
      half: number,
      colour: Triple,
      glow: number,
      thick = 0.008,
    ) => {
      for (const s of [-half, half])
        for (const t of [-half, half]) {
          bars.put(m++, [x, y + s, z + t], [2 * half, thick, thick], colour, glow);
          bars.put(m++, [x + s, y, z + t], [thick, 2 * half, thick], colour, glow);
          bars.put(m++, [x + s, y + t, z], [thick, thick, 2 * half], colour, glow);
        }
    };
    /** The place of the i-th of n steps on the diagonal: to the right, upwards and towards the eye. */
    const on = ({ at, half }: typeof LARGE, i: number, steps: number): Triple => {
      const along = half * (-1 + (2 * i + 1) / steps);
      return [at[0] + along, at[1] + along, at[2] + along];
    };
    const bead = (at: Triple, r: number, colour: Triple) =>
      beads.put(n++, at, [r, r, r], colour, 0.7);
    /** Beads that are not in use keep their number, so that no other flies to another cube. */
    const rest = (upTo: number, at: Triple, colour: Triple) => {
      while (n < upTo) bead(at, 0, colour);
    };

    for (const [cube, values, colour] of [
      [FIRST, a, GOLD],
      [SECOND, b, BLUE],
    ] as const) {
      frame(cube.at, cube.half, EDGE, 0.35);
      for (let i = 0; i < values; i++)
        bead(on(cube, i, values), Math.min(0.09, 0.26 / values), colour);
      rest(cube === FIRST ? MOST : 2 * MOST, on(cube, values - 1, values), colour);
    }
    frame(LARGE.at, LARGE.half, EDGE, 0.35);
    const all = both ? a * b : a + b;
    const r = Math.min(0.15, 0.62 / all);
    if (both)
      // For every value of the first a whole copy of the second.
      for (let i = 0; i < a; i++) {
        frame(on(LARGE, i, a), LARGE.half / a, GOLD, 0.5, 0.012);
        for (let j = 0; j < b; j++) bead(on(LARGE, i * b + j, all), r, BLUE);
      }
    else {
      frame(on(LARGE, (a - 1) / 2, all), (LARGE.half * a) / all, GOLD, 0.5, 0.012);
      frame(on(LARGE, a + (b - 1) / 2, all), (LARGE.half * b) / all, BLUE, 0.5, 0.012);
      for (let i = 0; i < all; i++) bead(on(LARGE, i, all), r, i < a ? GOLD : BLUE);
    }
    beads.keep(n);
    bars.keep(m);
    const words: Label[] = [
      { text: `${a}`, at: [-2.62, 0.52, 0], colour: '#ffb050' },
      { text: `${b}`, at: [-2.62, -0.52, 0], colour: '#7fb4ff' },
      {
        text: both
          ? `both at once: ${a} · ${b} = ${all}`
          : `one or the other: ${a} + ${b} = ${all}`,
        at: [LARGE.at[0], 1.27, 0],
      },
    ];
    labels.set(words);
  }
  show();

  const easel = await studio(host, {
    scene,
    from: [0.55, 1.5, 7.2],
    at: [0.72, -0.5, 0],
    field: 38,
    reach: [2.5, 16],
    glow: 0.3,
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
