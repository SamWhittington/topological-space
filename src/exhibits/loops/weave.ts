/** All lines in the disc that lie over the loops, and the disks round the puncture that none of them enters. */
import { back, ends, generators, join, lengthOf, letters, type Loop, type Map2 } from './model';

type Pair = readonly [number, number];

export interface Line {
  /** The angles at which it begins and ends on the rim of the disc. */
  from: number;
  to: number;
  /** Where on it a light stands at the time 0, counted from its middle; and the length of its loop. */
  start: number;
  length: number;
  loop: number;
}
/** A disk that touches the rim: at which angle, and how large. */
export interface Disk {
  angle: number;
  radius: number;
}

/** Words of up to so many letters, in which nothing is undone at once, as maps. */
function tiles(maps: Map2[], depth: number): Map2[] {
  const all: { map: Map2; last: number }[] = [{ map: [1, 0, 0, 1], last: -1 }];
  let [begin, end] = [0, 1];
  for (let d = 0; d < depth; d++) {
    for (const { map, last } of all.slice(begin, end))
      maps.forEach((step, i) => {
        if (last < 0 || (i + 2) % 4 !== last) all.push({ map: join(map, step), last: i });
      });
    [begin, end] = [end, all.length];
  }
  return all.map(({ map }) => map);
}

const DEPTH = 4;
/** Lines whose ends are nearer than this on the rim are left out. */
const SMALL = 0.07;

/** Where a map takes a point of the upper half plane. */
function moved([a, b, c, d]: Map2, [x, y]: Pair): Pair {
  const low = (c * x + d) ** 2 + (c * y) ** 2;
  return [((a * x + b) * (c * x + d) + a * c * y * y) / low, y / low];
}

/** The middle of the picture: where the loops a and b cross. The torus looks the same after half a turn about it. */
function middleOf([a, b]: readonly [Map2, Map2]): Pair {
  const [[p, q], [r, s]] = [ends(a), ends(b)];
  const x = (r * s - p * q) / (r + s - p - q);
  return [x, Math.sqrt(Math.max(1e-9, (x - p) * (q - x)))];
}

export function weave(length: number, twist: number, all: readonly Loop[]) {
  const pair = generators(length, twist);
  const maps = letters(pair);
  const [cx, cy] = middleOf(pair);
  const places = tiles(maps, DEPTH);
  /** The angle on the rim of a point of the real line, or of infinity. */
  const rim = (top: number, low: number) => 2 * Math.atan2(cy * low, top - cx * low);

  const lines: Line[] = [];
  const seen = new Set<number>();
  all.forEach(({ word }, loop) => {
    const whole = word.map((i) => maps[i]).reduce(join);
    const long = lengthOf(whole);
    const [p, q] = ends(whole);
    /** How far along the line, from its one end to the other, the point nearest to z lies. */
    const along = ([u, v]: Pair) => Math.log(Math.hypot(u - p, v) / Math.hypot(u - q, v));
    // Where the line is nearest to the middle of the picture there is a light, and so there is at every image.
    const light = along([cx, cy]);
    let turned: Map2 = [1, 0, 0, 1];
    for (const letter of word) {
      const own = back(turned);
      const [x, y] = [p, q].map((e): Pair => [own[0] * e + own[1], own[2] * e + own[3]]);
      for (const g of places) {
        const [from, to] = [x, y].map(([t, l]) => rim(g[0] * t + g[1] * l, g[2] * t + g[3] * l));
        if (Math.abs(Math.sin((from - to) / 2)) < SMALL / 2) continue;
        const near = (angle: number) =>
          Math.round(((angle + 9 * Math.PI) % (2 * Math.PI)) * 1500) % 9425;
        const key = near(from) * 9425 + near(to);
        if (seen.has(key)) continue;
        seen.add(key);
        // The middle, as the line itself sees it, in its first place.
        const middle = moved(join(turned, back(g)), [cx, cy]);
        lines.push({ from, to, start: light - along(middle), length: long, loop });
      }
      turned = join(turned, maps[letter]);
    }
  });

  // Round the puncture the surface is closed by a shift; above a quarter of it there is no loop.
  const [a, b] = pair;
  const round = join(join(a, b), join(back(a), back(b)));
  const top = Math.abs(round[1] / round[0]) / 4;
  const disks: Disk[] = [];
  const met = new Set<number>();
  for (const g of places) {
    const angle = rim(g[0], g[2]);
    const key = Math.round(((angle + 9 * Math.PI) % (2 * Math.PI)) * 1000) % 6283;
    if (met.has(key)) continue;
    met.add(key);
    // The middle as g sees it: how high it lies below the disk.
    const [, height] = moved(back(g), [cx, cy]);
    const radius = height / (height + top);
    if (radius > 0.004) disks.push({ angle, radius });
  }
  return { lines, disks };
}
