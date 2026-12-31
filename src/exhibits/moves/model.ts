/** A rope that is freed of its knot by letting it pass through itself five times. */
import drawings from './drawings.json';

type Pair = readonly [number, number];
/**
 * A knot, laid out by packing circles. The rope goes through the points in turn and comes back to the first.
 * Every second point is a crossing, of which its number is given, or minus one less where the rope goes under.
 * The crossings to be changed come last. SnapPy has confirmed, by isometries of the complements, that each
 * drawing after its changes is the next, and that the last becomes a loop without a knot.
 */
export interface Drawing {
  points: Pair[];
  crossings: number[];
  change: number[];
}
export const DRAWINGS = drawings as unknown as Drawing[];
export type Triple = [number, number, number];

/** Which crossing of which drawing each change is made at. */
export const CHANGES: readonly { drawing: number; crossing: number }[] = DRAWINGS.flatMap(
  ({ change }, drawing) => change.map((crossing) => ({ drawing, crossing })),
);

/** How the rope runs through each point: at a crossing the two ways are turned towards a right angle. */
export function ways({ points, crossings }: Drawing): Pair[] {
  const n = points.length;
  const all = points.map((_, i): Pair => {
    const [a, b] = [points[(i + n - 1) % n], points[(i + 1) % n]];
    return [(b[0] - a[0]) / 2, (b[1] - a[1]) / 2];
  });
  const first = new Map<number, number>();
  crossings.forEach((name, j) => {
    const [c, i] = [name < 0 ? -1 - name : name, 2 * j + 1];
    const other = first.get(c);
    if (other === undefined) return first.set(c, i);
    const [p, q] = [all[other], all[i]].map(([x, y]) => [x, y, Math.hypot(x, y)]);
    const [u, v] = [p, q].map(([x, y, l]): Pair => [x / l, y / l]);
    const side = u[0] * v[1] - u[1] * v[0] > 0 ? 1 : -1;
    const size = Math.hypot(u[0] + v[0], u[1] + v[1]);
    const m: Pair =
      size > 1e-6 ? [(u[0] + v[0]) / size, (u[1] + v[1]) / size] : [-u[1] * side, u[0] * side];
    const lean = (own: Pair, s: number, long: number): Pair => {
      const to: Pair = [(m[0] - s * m[1]) * Math.SQRT1_2, (m[1] + s * m[0]) * Math.SQRT1_2];
      const mixed: Pair = [own[0] + 0.6 * to[0], own[1] + 0.6 * to[1]];
      const l = long / Math.hypot(...mixed);
      return [mixed[0] * l, mixed[1] * l];
    };
    all[other] = lean(u, -side, p[2]);
    all[i] = lean(v, side, q[2]);
  });
  return all;
}

/**
 * The rope as so many points for each stretch between two points of the drawing. Heights are 1 where it goes over
 * and -1 where it goes under; `height` may say otherwise for a crossing.
 */
export function rope(
  drawing: Drawing,
  each: number,
  height: (crossing: number, over: boolean) => number = (_, over) => (over ? 1 : -1),
): Triple[] {
  const { points, crossings } = drawing;
  const n = points.length;
  const slopes = ways(drawing);
  const at = (j: number) => {
    const name = crossings[(j + crossings.length) % crossings.length];
    return height(name < 0 ? -1 - name : name, name >= 0);
  };
  const heights = points.map((_, i) => (i % 2 ? at((i - 1) / 2) : (at(i / 2 - 1) + at(i / 2)) / 2));
  return points.flatMap((p, i) => {
    const k = (i + 1) % n;
    return Array.from({ length: each }, (_, j): Triple => {
      const s = j / each;
      const [a, c] = [2 * s ** 3 - 3 * s * s + 1, 3 * s * s - 2 * s ** 3];
      const [b, d] = [s ** 3 - 2 * s * s + s, s ** 3 - s * s];
      const [x, y] = [0, 1].map(
        (z) => a * p[z] + b * slopes[i][z] + c * points[k][z] + d * slopes[k][z],
      );
      return [x, y, a * heights[i] + c * heights[k]];
    });
  });
}

const smooth = (x: number) => {
  const s = Math.min(1, Math.max(0, x));
  return s * s * (3 - 2 * s);
};

export interface Moment {
  /** The drawing, or as many as there are for the ring that is left at the end. */
  drawing: number;
  /** For a crossing, the share in which it has been changed. */
  changed: (crossing: number) => number;
  /** The crossing that is being changed, how near it is to the moment of passing, and how thick the rope is. */
  at: number | null;
  spark: number;
  thick: number;
}

/** What is seen after so many changes, of which the last may be under way. */
export function moment(time: number): Moment {
  const done = Math.min(CHANGES.length, Math.floor(time));
  const part = time - done;
  const now = CHANGES[done];
  const next = CHANGES[done + 1]?.drawing ?? DRAWINGS.length;
  const drawing = now?.drawing ?? DRAWINGS.length;
  // First the rope passes through itself; then, if it is drawn anew, it melts away and comes back.
  const passing = smooth(part / 0.45);
  const anew = now && next !== drawing;
  const thick = anew ? Math.abs(1 - 2 * smooth((part - 0.5) / 0.5)) : 1;
  if (anew && part > 0.75) return { drawing: next, changed: () => 0, at: null, spark: 0, thick };
  return {
    drawing,
    changed: (crossing) => {
      const i = CHANGES.findIndex((c) => c.drawing === drawing && c.crossing === crossing);
      return i < 0 || i > done ? 0 : i < done ? 1 : passing;
    },
    at: now ? now.crossing : null,
    spark: 4 * passing * (1 - passing),
    thick,
  };
}
