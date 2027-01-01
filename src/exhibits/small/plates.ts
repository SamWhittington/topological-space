/** One number measured twice: by its twos it must lie above one plate, and by its size below another. */
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Scene as Space, SphereGeometry } from 'three/webgpu';
import { floor } from '../../engines/floor';
import { type Label, Labels } from '../../engines/labels';
import { studio } from '../../engines/studio';
import { swarm, type Triple } from '../../engines/swarm';
import type { Scene } from '../../shell/Canvas';
import { calm } from '../../shell/motion';
import { DIGITS, plates, ROWS } from './model';

export interface View {
  r: number;
  q: number;
  /** The binary places that the table is allowed. */
  b: number;
}

const ORANGE: Triple = [1, 0.5, 0.1];
const BLUE: Triple = [0.15, 0.48, 1];
const WHITE: Triple = [1, 0.93, 0.8];
const DIM: Triple = [0.3, 0.36, 0.52];
/** The height at which a number 1 stands, and that of all the twos together. */
const [ONE, TALL] = [-0.2, 1.5];

export async function enter(host: HTMLElement, view: View): Promise<Scene<View>> {
  const scene = new Space();
  const bars = swarm(
    new RoundedBoxGeometry(1, 1, 1, 3, 0.05),
    2 + ROWS[1] + ROWS[1] * DIGITS[1],
    calm,
  );
  const beads = swarm(new SphereGeometry(1, 24, 16), 1, calm);
  const ground = floor(2.1);
  ground.position.y = -0.72;
  scene.add(ground, bars.mesh, beads.mesh);
  const labels = new Labels(host);

  function show() {
    const { r, q, b } = view;
    const { low, high } = plates(r, q, b);
    const all = q * (r - 1);
    const scale = TALL / all;
    const room = low <= high;
    let n = 0;
    // Each row from the whole turns brings q twos.
    for (let row = 0; row < r - 1; row++)
      bars.put(
        n++,
        [-1.25, ONE + scale * q * (row + 0.5), 0],
        [0.42, scale * q * 0.94, 0.42],
        BLUE,
        0.5,
      );
    // Every binary place takes one of them back.
    for (let k = 0; k < b; k++)
      bars.put(n++, [-0.6, ONE + scale * (all - k - 0.5), 0], [0.3, scale * 0.86, 0.3], DIM, 0.3);
    bars.put(n++, [0.75, ONE + scale * low, 0], [1.5, 0.035, 1.1], BLUE, 0.8);
    bars.put(n++, [0.75, ONE + scale * high + 0.05, 0], [1.5, 0.035, 1.1], ORANGE, 0.8);
    bars.keep(n);
    beads.put(0, [0.75, ONE, 0.2], room ? [0.075, 0.075, 0.075] : [0, 0, 0], WHITE, 1.6);
    beads.keep(1);
    const words: Label[] = [
      { text: `${r - 1} · ${q} twos`, at: [-1.3, ONE + TALL + 0.17, 0], colour: '#7fb4ff' },
      {
        text: `D is a multiple of ${low < 0 ? `1/${2 ** -low}` : 2 ** low}`,
        at: [0.75, ONE + scale * low + (room ? -0.2 : 0.3), 0.3],
        colour: '#7fb4ff',
      },
      {
        text: `D is at most ${(2 ** high).toFixed(2)}`,
        at: [0.75, ONE + scale * high + (room ? 0.38 : -0.16), 0.3],
        colour: '#ffb050',
      },
    ];
    if (!room)
      words.push({
        text: 'no room for D',
        at: [0.75, ONE + (scale * (low + high)) / 2, 0.3],
        colour: '#ff9a8a',
      });
    if (b) words.push({ text: `${b} back`, at: [-0.55, ONE + TALL + 0.17, 0], colour: '#8f98ab' });
    labels.set(words);
  }
  show();

  const easel = await studio(host, {
    scene,
    from: [0.3, 1.9, 6.3],
    at: [0.78, 0.3, 0],
    field: 36,
    reach: [2.5, 14],
    glow: 0.3,
    labels,
    advance: (seconds) => [bars, beads].map((s) => s.advance(seconds)).some(Boolean),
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
