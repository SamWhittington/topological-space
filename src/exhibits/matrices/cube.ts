/** All products of an entry a with an entry b, and the entry c into which they go: 4 times 4 times 4 places. */
import { BoxGeometry, Scene as Space, SphereGeometry } from 'three/webgpu';
import { type Label, Labels } from '../../engines/labels';
import { studio } from '../../engines/studio';
import { swarm, type Triple } from '../../engines/swarm';
import type { Scene } from '../../shell/Canvas';
import { calm } from '../../shell/motion';
import { entry, SEVEN, total, wanted } from './model';

export interface View {
  /** For each of the seven multiplications 1 or 0. */
  on: string;
}

const GOLD: Triple = [1, 0.5, 0.1];
const BLUE: Triple = [0.15, 0.48, 1];
const DIM: Triple = [0.3, 0.36, 0.5];
const GREEN: Triple = [0.3, 1, 0.55];
const WHITE: Triple = [1, 0.95, 0.85];
const FOUR = [0, 1, 2, 3];
/** Half the side of a frame round a place. */
const HALF = 0.17;
const spot = (i: number) => -0.9 + 0.6 * i;

export async function enter(host: HTMLElement, view: View): Promise<Scene<View>> {
  const scene = new Space();
  const beads = swarm(new SphereGeometry(1, 20, 14), 64, calm);
  const bars = swarm(new BoxGeometry(1, 1, 1), 8 * 12, calm);
  scene.add(beads.mesh, bars.mesh);
  const labels = new Labels(host);

  function show() {
    const chosen = SEVEN.filter((_, i) => view.on[i] === '1');
    let [n, m] = [0, 0];
    for (const a of FOUR)
      for (const b of FOUR)
        for (const c of FOUR) {
          const sum = total(chosen, a, b, c);
          const here = wanted(a, b, c);
          const [x, y, z] = [spot(a), spot(c), spot(b)];
          // As many as it counts; a place that is filled as wanted shines.
          const r = sum ? 0.085 * Math.cbrt(Math.abs(sum)) : 0.018;
          const colour = !sum ? DIM : here && sum === 1 ? WHITE : sum > 0 ? GOLD : BLUE;
          beads.put(n++, [x, y, z], [r, r, r], colour, !sum ? 0.15 : colour === WHITE ? 1.5 : 0.6);
          if (!here) continue;
          for (const s of [-HALF, HALF])
            for (const t of [-HALF, HALF]) {
              bars.put(m++, [x, y + s, z + t], [2 * HALF, 0.012, 0.012], GREEN, 0.6);
              bars.put(m++, [x + s, y, z + t], [0.012, 2 * HALF, 0.012], GREEN, 0.6);
              bars.put(m++, [x + s, y + t, z], [0.012, 0.012, 2 * HALF], GREEN, 0.6);
            }
        }
    beads.keep(n);
    bars.keep(m);
    const words: Label[] = FOUR.flatMap((i) => [
      { text: entry('a', i), at: [spot(i), -1.2, 1.25] as Triple, colour: '#ffb050' },
      { text: entry('b', i), at: [1.25, -1.2, spot(i)] as Triple, colour: '#ff6f92' },
      { text: entry('c', i), at: [-1.25, spot(i), 1.25] as Triple, colour: '#7fb4ff' },
    ]);
    labels.set(words);
  }
  show();

  const easel = await studio(host, {
    scene,
    from: [3.7, 2.4, 6.5],
    at: [0.55, -0.66, 0],
    field: 34,
    reach: [3, 14],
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
