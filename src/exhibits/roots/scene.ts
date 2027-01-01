import { BoxGeometry, Scene as Space, SphereGeometry, TorusGeometry } from 'three/webgpu';
import { floor } from '../../engines/floor';
import { type Label, Labels } from '../../engines/labels';
import { studio } from '../../engines/studio';
import { swarm, type Triple } from '../../engines/swarm';
import type { Scene } from '../../shell/Canvas';
import { calm } from '../../shell/motion';
import { type Kind, POWERS, sum } from './model';

export interface View {
  kind: Kind;
  n: number;
  /** Whether the roots of W are shown. */
  rings: boolean;
}

/** Of f, g and h. */
export const COLOURS = ['#ffb050', '#ff6f92', '#5aa2ff'] as const;
const LIGHT: Triple[] = [
  [1, 0.5, 0.1],
  [1, 0.14, 0.34],
  [0.12, 0.42, 1],
];
const GREEN: Triple = [0.3, 1, 0.55];
const AXIS: Triple = [0.35, 0.45, 0.7];
/** At most so many roots of one part, and so many beads on one of them. */
const MANY = POWERS[1];
const MOST = 3 * MANY * MANY;
/** Of the plane in the picture, and of a bead. */
const [SCALE, BEAD] = [1.05, 0.1];

export async function enter(host: HTMLElement, view: View): Promise<Scene<View>> {
  const scene = new Space();
  const beads = swarm(new SphereGeometry(1, 24, 16), MOST, calm);
  const rings = swarm(new TorusGeometry(1, 0.13, 10, 36).rotateX(Math.PI / 2), MOST, calm);
  const axes = swarm(new BoxGeometry(1, 1, 1), 2, calm);
  scene.add(floor(2.05), beads.mesh, rings.mesh, axes.mesh);
  const labels = new Labels(host);

  function show() {
    const { roots } = sum(view.kind, view.n);
    axes.put(0, [0, 0, 0], [3.9, 0.012, 0.012], AXIS, 0.35);
    axes.put(1, [0, 0, 0], [0.012, 0.012, 3.9], AXIS, 0.35);
    axes.keep(2);
    // Every bead has a number of its own: by the part, the root and the level. So a root glides to where it goes, and
    // none turns into one of another part.
    for (let i = 0; i < MOST; i++) {
      const own = roots.find((r) => r.of === Math.floor(i / MANY ** 2)) ?? roots[0];
      const at: Triple = [SCALE * own.at[0], BEAD, -SCALE * own.at[1]];
      beads.put(i, at, [0, 0, 0], LIGHT[own.of], 0);
      rings.put(i, at, [0, 0, 0], GREEN, 0);
    }
    const count = [0, 0, 0];
    const words: Label[] = [
      { text: '0', at: [-0.36, 0.02, 0.2], colour: '#8f98ab' },
      { text: '1', at: [SCALE, 0.02, 0.2], colour: '#8f98ab' },
      { text: 'i', at: [-0.36, 0.02, -SCALE], colour: '#8f98ab' },
    ];
    for (const { at, times, of } of roots) {
      const first = MANY * (MANY * of + count[of]++);
      const [x, z] = [SCALE * at[0], -SCALE * at[1]];
      for (let k = 0; k < times; k++) {
        const high = BEAD * (1 + 2.1 * k);
        beads.put(first + k, [x, high, z], [BEAD, BEAD, BEAD], LIGHT[of], k ? 0.9 : 0.45);
        // W has a root for every bead above the first.
        if (k && view.rings) {
          const wide = 1.35 * BEAD;
          rings.put(first + k, [x, high, z], [wide, wide, wide], GREEN, 1);
        }
      }
      if (times > 1)
        words.push({
          text: `${times}×`,
          at: [x, BEAD * 2.1 * times + 0.14, z],
          colour: COLOURS[of],
        });
    }
    beads.keep(MOST);
    rings.keep(MOST);
    labels.set(words);
  }
  show();

  const easel = await studio(host, {
    scene,
    from: [0.55, 3.5, 5.7],
    at: [0.72, 0, 0.3],
    field: 36,
    reach: [2, 14],
    glow: 0.3,
    labels,
    advance: (seconds) => [beads, rings, axes].map((s) => s.advance(seconds)).some(Boolean),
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
