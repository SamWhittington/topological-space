import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { BoxGeometry, type Ray, Scene as Space, SphereGeometry } from 'three/webgpu';
import { Labels } from '../../engines/labels';
import { studio } from '../../engines/studio';
import { swarm, type Triple } from '../../engines/swarm';
import type { Scene } from '../../shell/Canvas';
import { calm } from '../../shell/motion';
import { doubts, filled, passed, read, SEES, type Word } from './model';

export interface View {
  n: number;
  stencils: string;
}

/** Alice, Bob and Carol. */
export const PEOPLE = ['Alice', 'Bob', 'Carol'] as const;
export const COLOURS = ['#ffb050', '#ff6f92', '#5aa2ff'] as const;
const LIGHT: Triple[] = [
  [1, 0.5, 0.1],
  [1, 0.14, 0.34],
  [0.12, 0.42, 1],
];
/** The axis of the picture along which each of i, j, k runs: to the right, upwards, and towards the eye. */
const AXIS = [0, 1, 2] as const;
/** How far the stencils stand from the middle of the cube. */
const WALL = -1.5;
const MOST = 8;

/** The axis that someone cannot see. */
const blind = (who: number) => 3 - SEES[who][0] - SEES[who][1];

export async function enter(
  host: HTMLElement,
  view: View,
  tapped: (who: number, at: number) => void,
): Promise<Scene<View>> {
  const scene = new Space();
  const lamps = swarm(new SphereGeometry(1, 24, 16), MOST ** 3, calm);
  const tiles = swarm(new RoundedBoxGeometry(1, 1, 1, 3, 0.12), 3 * MOST ** 2, calm);
  const rods = swarm(new BoxGeometry(1, 1, 1), 3 * MOST ** 2, calm);
  for (const { mesh } of [lamps, tiles, rods]) scene.add(mesh);
  const labels = new Labels(host);

  const place = (n: number, x: number) => -1 + (2 * x + 1) / n;
  const along = (axis: number, a: number, b: number): Triple =>
    [0, 1, 2].map((x) => (x === axis ? a : b)) as unknown as Triple;

  function show() {
    const { n } = view;
    const stencils = read(n, view.stencils) ?? filled(n, true);
    const words = passed(n, stencils);
    const kept = new Set(words.map(String));
    const red = doubts(n, words);
    const unsure = new Set(red.flatMap((d) => d.words.map(String)));
    const clean = !red.length;
    const size = 1 / n;
    let i = 0;
    for (let a = 0; a < n; a++)
      for (let b = 0; b < n; b++)
        for (let c = 0; c < n; c++) {
          const name = String([a, b, c]);
          const at: Triple = [place(n, a), place(n, b), place(n, c)];
          const r = size * (kept.has(name) ? 0.34 : 0.09);
          const [colour, glow]: [Triple, number] = !kept.has(name)
            ? [[0.3, 0.36, 0.5], 0.1]
            : unsure.has(name)
              ? [[1, 0.13, 0.06], 0.55]
              : [[1, 0.95, 0.85], 1.9];
          lamps.put(i++, at, [r, r, r], colour, glow);
        }
    lamps.keep(i);

    i = 0;
    SEES.forEach(([p, q], who) => {
      for (let at = 0; at < n * n; at++) {
        const open = stencils[who][at];
        const spot = [WALL, WALL, WALL];
        spot[AXIS[p]] = place(n, Math.floor(at / n));
        spot[AXIS[q]] = place(n, at % n);
        const colour = LIGHT[who].map((x) => (open ? x : 0.05 + 0.06 * x)) as unknown as Triple;
        tiles.put(
          i++,
          spot as unknown as Triple,
          along(blind(who), 0.05, 1.86 * size),
          colour,
          open ? 0.55 : 0.02,
        );
      }
    });
    tiles.keep(i);

    // Every tile has one rod of its own, so that none flies across when others go: a thread to the lamp that is seen
    // there, or a red bar where lamps look alike, or nothing.
    SEES.forEach((_, who) => {
      for (let at = 0; at < n * n; at++) {
        const middle = [0, 0, 0];
        middle[SEES[who][0]] = place(n, Math.floor(at / n));
        middle[SEES[who][1]] = place(n, at % n);
        rods.put(who * n * n + at, middle as unknown as Triple, [0, 0, 0], LIGHT[who], 0);
      }
    });
    const rod = (
      who: number,
      word: Word,
      from: number,
      to: number,
      thick: number,
      red: boolean,
    ) => {
      const axis = blind(who);
      const at = word.map((x, k) =>
        k === axis ? (from + to) / 2 : place(n, x),
      ) as unknown as Triple;
      const own = who * n * n + word[SEES[who][0]] * n + word[SEES[who][1]];
      const size = along(axis, to - from, thick);
      rods.put(own, at, size, red ? [1, 0.1, 0.05] : LIGHT[who], red ? 0.9 : 1.1);
    };
    if (clean)
      for (const word of words)
        SEES.forEach((_, who) => rod(who, word, WALL, place(n, word[blind(who)]), 0.011, false));
    for (const { who, words: same } of red) {
      const ends = same.map((w) => place(n, w[blind(who)]));
      rod(who, same[0], Math.min(...ends), Math.max(...ends), 0.1 * size, true);
    }
    rods.keep(3 * n * n);

    labels.set([
      { text: 'Alice', at: [1.3, WALL, -0.9], colour: COLOURS[0] },
      { text: 'Bob', at: [0, 1.25, WALL], colour: COLOURS[1] },
      { text: 'Carol', at: [WALL, 1.25, 0], colour: COLOURS[2] },
      // Each wire where the walls of its two ends meet.
      { text: 'i', at: [0, WALL, WALL] },
      { text: 'j', at: [WALL, 1.05, WALL] },
      { text: 'k', at: [WALL, WALL, 0] },
    ]);
  }
  show();

  const easel = await studio(host, {
    scene,
    from: [4.3, 2.9, 5.2],
    at: [0.3, -0.42, 0],
    field: 34,
    reach: [3, 14],
    glow: 0.32,
    labels,
    advance: (seconds) =>
      // All three, so that none waits for another.
      [lamps, tiles, rods].map((s) => s.advance(seconds)).some(Boolean),
    tap({ origin, direction }: Ray) {
      const { n } = view;
      const from = origin.toArray();
      const way = direction.toArray();
      const hits = SEES.flatMap(([p, q], who) => {
        const t = (WALL - from[blind(who)]) / way[blind(who)];
        const [a, b] = [p, q].map((x) => Math.floor(((from[x] + t * way[x] + 1) / 2) * n));
        return t > 0 && a >= 0 && b >= 0 && a < n && b < n ? [{ t, who, at: a * n + b }] : [];
      }).sort((a, b) => a.t - b.t);
      if (hits[0]) tapped(hits[0].who, hits[0].at);
    },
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
