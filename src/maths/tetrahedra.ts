/** The two ideal tetrahedra of the figure-eight knot in hyperbolic space, each about its own middle. */
import {
  type Complex,
  compose,
  type Ideal,
  type Moebius,
  ONE,
  over,
  plus,
  ray,
  reverse,
  through,
  times,
  ZERO,
} from './complex';
import { add, apply, dot, form, type Mat, scale, transpose, unit, type Vec } from './geometry';
import type { Surgery } from './knot';

/** SnapPy's m004: face i of either tetrahedron meets the other so that corner j goes to GLUE[i][j]. */
export const GLUE = [
  [0, 1, 3, 2],
  [1, 3, 0, 2],
  [1, 0, 2, 3],
  [2, 0, 3, 1],
];
export const SIDES = [0, 1, 2, 3];

/** What stands round the core of the surgery, or round the cusp: at each corner a tube about a line. */
export interface Tube {
  /** Light rays to the ends of the line, as covectors: their product at a point is the square of a cosh. */
  ends: [Vec, Vec];
}

export interface Tetrahedron {
  planes: Vec[];
  /** Takes what has left through this face into the other tetrahedron. */
  glue: Mat[];
  tubes: Tube[];
}

/** A vector as the covector of its products, and back. */
const lower = ([x, y, z, w]: Vec): Vec => [x, y, z, -w];

/** Solves for the vector with these products. */
function solve(rows: Vec[], values: number[]): Vec {
  const m = rows.map((row, i) => [...row, values[i]]);
  for (let i = 0; i < 4; i++) {
    const best = m.reduce(
      (b, row, j) => (j >= i && Math.abs(row[i]) > Math.abs(m[b][i]) ? j : b),
      i,
    );
    [m[i], m[best]] = [m[best], m[i]];
    for (let j = 0; j < 4; j++) {
      const factor = m[j][i] / m[i][i];
      if (j !== i) m[j] = m[j].map((x, c) => x - factor * m[i][c]);
    }
  }
  return m.map((row, i) => row[4] / row[i]) as unknown as Vec;
}

/** The plane through three light rays, with the fourth on its inner side. */
function plane([a, b, c]: Vec[], inside: Vec): Vec {
  // Any vector that is no combination of the three fixes the scale.
  const n = solve([a, b, c, inside], [0, 0, 0, -1]);
  return unit(-1, n);
}

/** An isometry that takes a point of the hyperboloid to the origin: the reflection that swaps the two, and one that fixes the origin. */
function centring(p: Vec): Mat {
  const half = unit(-1, add(p, [0, 0, 0, 1], -1));
  const rows = [0, 1, 2, 3].map((i) => {
    const e: Vec = [+(i === 0), +(i === 1), +(i === 2), +(i === 3)];
    const row = add(e, lower(half), -2 * half[i]);
    return i === 0 ? scale(row, -1) : row;
  });
  return rows as unknown as Mat;
}

/** The isometry that takes three light rays to three others and one side of their plane to the other side. */
function carry(from: Vec[], n: Vec, to: Vec[], m: Vec): Mat {
  const products = (v: Vec[]) => [form(-1, v[1], v[2]), form(-1, v[0], v[2]), form(-1, v[0], v[1])];
  const [a, b] = [products(from), products(to)];
  const ratio = a.map((x, i) => x / b[i]);
  const size = Math.sqrt(ratio[0] * ratio[1] * ratio[2]);
  const images = [...to.map((v, i) => scale(v, size / ratio[i])), scale(lower(m), -1)];
  const sources = [...from, lower(n)];
  // Row by row: the covector whose values on the sources are the coordinates of the images.
  return [0, 1, 2, 3].map((r) =>
    solve(
      sources,
      images.map((v) => v[r]),
    ),
  ) as unknown as Mat;
}

/** The other fixed point of a map that fixes a given one. */
function partner([a, b, c, d]: Moebius, [p, q]: Ideal): Ideal {
  // The matrix less the eigenvalue of the known vector has the other eigenvector for its columns.
  const near = Math.hypot(...p) > Math.hypot(...q);
  const value = near
    ? over(plus(times(a, p), times(b, q)), p)
    : over(plus(times(c, p), times(d, q)), q);
  const columns: Ideal[] = [
    [plus(a, value, -1), c],
    [b, plus(d, value, -1)],
  ];
  const size = (x: Ideal) => Math.hypot(...x[0], ...x[1]);
  return size(columns[0]) > size(columns[1]) ? columns[0] : columns[1];
}

export function tetrahedra({ z, w }: Surgery): Tetrahedron[] {
  const corners = [z, w].map((shape): Ideal[] => [
    [ONE, ZERO],
    [ZERO, ONE],
    [ONE, ONE],
    [shape, ONE],
  ]);
  const rays = corners.map((c) => c.map(ray));
  const others = (i: number) => SIDES.filter((j) => j !== i);

  // About its middle, the point as far from all four faces.
  const centred = rays.map((r) => {
    const planes = SIDES.map((i) =>
      plane(
        others(i).map((j) => r[j]),
        r[i],
      ),
    );
    const middle = solve(planes, [-1, -1, -1, -1]);
    const move = centring(unit4(middle));
    const moved = r.map((v) => apply(move, v));
    return {
      move,
      rays: moved,
      planes: SIDES.map((i) =>
        plane(
          others(i).map((j) => moved[j]),
          moved[i],
        ),
      ),
    };
  });

  // In the plane of the ends at infinity the glueing is a map of three points to three.
  const maps = [0, 1].map((t) =>
    SIDES.map((i) => {
      const [a, b, c] = others(i);
      const to = GLUE[i];
      const target = corners[1 - t];
      return compose(
        through(target[to[a]], target[to[b]], target[to[c]]),
        reverse(through(corners[t][a], corners[t][b], corners[t][c])),
      );
    }),
  );

  return [0, 1].map((t) => ({
    planes: centred[t].planes,
    glue: SIDES.map((i) => {
      const [here, there] = [centred[t], centred[1 - t]];
      const from = others(i);
      return carry(
        from.map((j) => here.rays[j]),
        here.planes[i],
        from.map((j) => there.rays[GLUE[i][j]]),
        there.planes[GLUE[i][i]],
      );
    }),
    tubes: SIDES.map((corner) => {
      const round = turnsAbout(maps, t, corner);
      const [p, q] = [corners[t][corner], partner(round, corners[t][corner])];
      const ends = [p, q].map((end) => scale(lower(apply(centred[t].move, ray(end))), -1)) as [
        Vec,
        Vec,
      ];
      const product = -form(-1, lower(ends[0]), lower(ends[1]));
      return { ends: [scale(ends[0], 2 / product), ends[1]] };
    }),
  }));
}

const unit4 = (p: Vec) => scale(p, Math.sign(p[3]) / Math.sqrt(-form(-1, p, p)));

/** Of the maps that go round a corner and come back to it, the one that moves most along the core. */
function turnsAbout(maps: Moebius[][], start: number, corner: number): Moebius {
  const known = new Map<string, Moebius>([[`${start}${corner}`, [ONE, ZERO, ZERO, ONE]]]);
  const queue: [number, number][] = [[start, corner]];
  let best: { map: Moebius; size: number } | undefined;
  for (const [t, c] of queue)
    for (const face of SIDES) {
      if (face === c) continue;
      const next: [number, number] = [1 - t, GLUE[face][c]];
      // Carries the tetrahedron at the start of the walk to where it is seen from after this step.
      const map = compose(maps[t][face], known.get(`${t}${c}`)!);
      const back = known.get(next.join(''));
      if (!back) {
        known.set(next.join(''), map);
        queue.push(next);
        continue;
      }
      const loop = compose(reverse(back), map);
      const size = spread(loop);
      if (!best || size > best.size) best = { map: loop, size };
    }
  return best!.map;
}

/** How far the trace of a map, made free of its scale, is from that of a shift. */
function spread([a, b, c, d]: Moebius): number {
  const det = plus(times(a, d), times(b, c), -1);
  const trace: Complex = plus(a, d);
  return Math.hypot(...plus(over(times(trace, trace), det), [4, 0], -1));
}
void dot;
void transpose;
