import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { BoxGeometry, Scene as Space, SphereGeometry } from 'three/webgpu';
import { type Label, Labels } from '../../engines/labels';
import { studio } from '../../engines/studio';
import { swarm, type Triple } from '../../engines/swarm';
import type { Scene } from '../../shell/Canvas';
import { calm } from '../../shell/motion';
import { power, ROWS } from './model';

export interface View {
  /** One number on the winding line, or a table. */
  what: string;
  /** The binary digits that the reader keeps. */
  q: number;
  /** Of the number: how often it has gone round, and by which share of a step it is off. */
  turns: number;
  off: number;
  r: number;
  rounds: boolean;
  wraps: boolean;
}

export const LAPS = 3;
const MOST = (LAPS + 1) * 64;
const WHITE: Triple = [1, 0.93, 0.8];
/** Small in size, and small by divisibility. */
const SMALL: Triple = [1, 0.5, 0.1];
const EVEN: Triple = [0.15, 0.48, 1];
const DIM: Triple = [0.3, 0.36, 0.52];

export async function enter(host: HTMLElement, view: View): Promise<Scene<View>> {
  const scene = new Space();
  const beads = swarm(new SphereGeometry(1, 20, 14), MOST + 2, calm);
  const bars = swarm(new RoundedBoxGeometry(1, 1, 1, 3, 0.08), 2 * ROWS[1] ** 2, calm);
  const rods = swarm(new BoxGeometry(1, 1, 1), ROWS[1] ** 2 + 8, calm);
  for (const { mesh } of [beads, bars, rods]) scene.add(mesh);
  const labels = new Labels(host);

  /** Whole numbers on a line that is wound so that 2^q of them go round once. */
  function winding() {
    const round = 2 ** view.q;
    const at = (x: number, out = 1): Triple => {
      const angle = (2 * Math.PI * x) / round - 0.5;
      return [
        1.25 * out * Math.sin(angle),
        -0.84 + (0.68 * x) / round,
        1.25 * out * Math.cos(angle),
      ];
    };
    const value = 1 + view.turns * round + view.off;
    let n = 0;
    for (let x = 0; x < LAPS * round; x++) {
      const same = x % round === 1;
      const size = (same ? 0.062 : 0.036) * Math.min(1, 1.25 - view.q / 12);
      beads.put(n++, at(x), [size, size, size], same ? EVEN : DIM, same ? 1.1 : 0.35);
    }
    beads.put(n++, at(value, 1.11), [0.085, 0.085, 0.085], WHITE, 1.8);
    beads.keep(n);
    bars.keep(0);
    // The numbers that the reader cannot tell apart stand above one another.
    const [low, high] = [at(1), at(1 + (LAPS - 1) * round)];
    rods.put(
      0,
      [low[0], (low[1] + high[1]) / 2, low[2]],
      [0.014, high[1] - low[1], 0.014],
      EVEN,
      0.8,
    );
    rods.keep(1);
    const words: Label[] = Array.from({ length: LAPS }, (_, k) => ({
      text: `${1 + k * round}`,
      at: at(1 + k * round, 0.84),
      colour: '#7fb4ff',
    }));
    const off = view.off ? ` + ${view.off.toFixed(2)}` : '';
    words.push({ text: `${1 + view.turns * round}${off}`, at: at(value, 1.34) });
    labels.set(words);
  }

  function table() {
    const { r, q } = view;
    const words: Label[] = [];
    const apart = 2.5 / r;
    const spot = (x: number) => (x - (r - 1) / 2) * apart;
    /** Of a bar, for the exponent of its entry. */
    const tall = (n: number) => (1.15 * n) / (q * (r - 1));
    let n = 0;
    for (let i = 0; i < r; i++)
      for (let j = 0; j < r; j++) {
        const exponent = q * (j - i);
        const gone = (exponent < 0 && view.rounds) || (exponent > 0 && view.wraps);
        const colour = exponent ? (exponent > 0 ? EVEN : SMALL) : WHITE;
        const high = gone ? 0 : tall(exponent);
        const wide = (gone ? 0.14 : 0.66) * apart;
        // An entry 1 is a plate at the level of the floor; above it stand the large ones, and the small hang below.
        bars.put(
          r * r + n,
          [spot(j), 0, spot(i)],
          [0.94 * apart, 0.02, 0.94 * apart],
          [0.16, 0.2, 0.32],
          0.12,
        );
        bars.put(
          n,
          [spot(j), high / 2, spot(i)],
          [wide, Math.abs(high) + 0.05, wide],
          gone ? DIM : colour,
          gone ? 0.1 : exponent ? 0.5 : 1.3,
        );
        words.push({
          text: gone ? '0' : power(exponent),
          // Over its own tile: below a bar that hangs it would seem to belong to a tile in front.
          at: [spot(j), high > 0 ? high + 0.16 : 0.07, spot(i)],
          colour: gone ? '#8f98ab' : exponent > 0 ? '#7fb4ff' : undefined,
        });
        n++;
      }
    bars.keep(2 * n);
    beads.keep(0);
    rods.keep(0);
    labels.set(words);
  }
  const show = () => (view.what === 'number' ? winding() : table());
  show();

  const easel = await studio(host, {
    scene,
    from: [2.3, 2.7, 5.6],
    at: [0.62, -0.5, 0],
    field: 36,
    reach: [2.5, 14],
    glow: 0.3,
    labels,
    advance: (seconds) => [beads, bars, rods].map((s) => s.advance(seconds)).some(Boolean),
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
