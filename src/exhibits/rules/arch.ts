/** Long words sorted by their share of gold letters: a bar for each share, and the arch to which the bars grow. */
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Scene as Space, SphereGeometry } from 'three/webgpu';
import { Labels } from '../../engines/labels';
import { studio } from '../../engines/studio';
import { swarm, type Triple } from '../../engines/swarm';
import type { Scene } from '../../shell/Canvas';
import { calm } from '../../shell/motion';
import { arch, LENGTHS, slice } from './model';

export interface View {
  a: number;
  b: number;
  share: number;
  letters: number;
}

const DOTS = 140;
/** From no gold at the left end to gold alone at the right one; and the height of the line over all. */
const [LEFT, WIDE, FLOOR, TALL] = [-1.9, 3.8, -0.95, 1.9];
const GOLD: Triple = [1, 0.5, 0.1];
const BLUE: Triple = [0.15, 0.48, 1];
const WHITE: Triple = [1, 0.95, 0.85];
const GREEN: Triple = [0.3, 1, 0.55];

export async function enter(host: HTMLElement, view: View): Promise<Scene<View>> {
  const scene = new Space();
  const bars = swarm(new RoundedBoxGeometry(1, 1, 1, 3, 0.06), LENGTHS[1] + 3, calm);
  const dots = swarm(new SphereGeometry(1, 16, 10), DOTS + 2, calm);
  scene.add(bars.mesh, dots.mesh);
  const labels = new Labels(host);

  function show() {
    const { a, b, share, letters } = view;
    const top = Math.log2(a + b);
    const scale = TALL / top;
    const high = (bits: number) => FLOOR + scale * bits;
    // What is always there comes first, and keeps its number when the bars change theirs.
    let n = 0;
    bars.put(n++, [0, high(top), 0], [WIDE + 0.3, 0.014, 0.014], GREEN, 1);
    bars.put(n++, [0, FLOOR - 0.03, 0], [WIDE + 0.5, 0.03, 0.7], [0.16, 0.2, 0.32], 0.12);
    for (let k = 0; k <= letters; k++) {
      const p = k / letters;
      const long = Math.max(0.01, scale * slice(letters, k, a, b));
      const colour = GOLD.map((x, i) => p * x + (1 - p) * BLUE[i]) as unknown as Triple;
      const wide = (0.72 * WIDE) / (letters + 1);
      bars.put(n++, [LEFT + WIDE * p, FLOOR + long / 2, 0], [wide, long, 0.3], colour, 0.4);
    }
    bars.keep(n);
    for (let i = 0; i <= DOTS; i++) {
      const p = i / DOTS;
      dots.put(i, [LEFT + WIDE * p, high(arch(p, a, b)), 0], [0.014, 0.014, 0.014], WHITE, 0.9);
    }
    const bead: Triple = [LEFT + WIDE * share, high(arch(share, a, b)), 0];
    dots.put(DOTS + 1, bead, [0.065, 0.065, 0.065], WHITE, 1.8);
    dots.keep(DOTS + 2);
    labels.set([
      { text: 'all blue', at: [LEFT, FLOOR - 0.2, 0.3], colour: '#7fb4ff' },
      { text: 'all gold', at: [LEFT + WIDE, FLOOR - 0.2, 0.3], colour: '#ffb050' },
      { text: `all words: log₂ ${a + b}`, at: [0, high(top) + 0.17, 0], colour: '#7be3a0' },
    ]);
  }
  show();

  const easel = await studio(host, {
    scene,
    from: [0.5, 0.9, 7],
    at: [0.72, -0.6, 0],
    field: 36,
    reach: [2.5, 14],
    glow: 0.3,
    labels,
    advance: (seconds) => [bars, dots].map((s) => s.advance(seconds)).some(Boolean),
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
