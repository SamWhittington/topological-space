/** The twins as a net of points, their common curvature, and how they are set upright beside one another. */
import { flat, frames, normalOf, type Parts, raised, type Triple, twin } from './model';

/** Steps round the plane curves, and along the torus through both of its halves. */
export const [ROUND, LONG] = [96, 576];
const H = [(2 * Math.PI) / ROUND, (4 * Math.PI) / LONG] as const;

export interface Net {
  /** Row after row along the torus, with the first line once more at the end of both. */
  parts: Parts[];
  /** From the way the net is given to the way it stands: the axis of its symmetry goes up. */
  stand(p: Triple): Triple;
  /** The middle of a twin. */
  middle(e: number): Triple;
}

export function net(): Net {
  const rows = frames(LONG);
  const half = Array.from({ length: LONG / 2 }, (_, j) =>
    Array.from({ length: ROUND }, (__, i) => flat(i * H[0], j * H[1])),
  );
  const parts = rows.flatMap((frame, j) =>
    Array.from({ length: ROUND + 1 }, (_, i) => raised(half[j % half.length][i % ROUND], frame)),
  );
  // Half a round along the torus is half a turn about the axis.
  const [, ...axis] = rows[LONG / 2].turn;
  const size = Math.hypot(...axis);
  const up = axis.map((x) => x / size) as Triple;
  const level = Math.hypot(up[0], up[2]);
  const one: Triple = [up[2] / level, 0, -up[0] / level];
  const two: Triple = [
    one[1] * up[2] - one[2] * up[1],
    one[2] * up[0] - one[0] * up[2],
    one[0] * up[1] - one[1] * up[0],
  ];
  const dot = (a: Triple, b: Triple) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  return {
    parts,
    stand: (p) => [dot(one, p), dot(up, p), dot(two, p)],
    middle(e) {
      const sum: Triple = [0, 0, 0];
      parts.forEach((p) => twin(p, e).forEach((x, i) => (sum[i] += x / parts.length)));
      return sum;
    },
  };
}

/** The mean curvature at every point of the net, which both twins have: that of the one is taken. */
export function curvature(parts: Parts[], e: number): Float32Array {
  const at = (i: number, j: number) =>
    parts[((j + LONG) % LONG) * (ROUND + 1) + ((i + ROUND) % ROUND)];
  const points = parts.map((p) => twin(p, e));
  const own = (i: number, j: number) =>
    points[((j + LONG) % LONG) * (ROUND + 1) + ((i + ROUND) % ROUND)];
  return Float32Array.from(parts, (_, n) => {
    const [i, j] = [n % (ROUND + 1), Math.floor(n / (ROUND + 1))];
    const normal = normalOf(at(i, j), e);
    const p = own(i, j);
    let [bend, size] = [0, 0];
    for (const [di, dj, h] of [
      [1, 0, H[0]],
      [0, 1, H[1]],
    ]) {
      const [a, b] = [own(i + di, j + dj), own(i - di, j - dj)];
      for (let k = 0; k < 3; k++) {
        bend += ((a[k] + b[k] - 2 * p[k]) * normal[k]) / (h * h);
        size += ((a[k] - b[k]) / (2 * h)) ** 2;
      }
    }
    return bend / size;
  });
}
