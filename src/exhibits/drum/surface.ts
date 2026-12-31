/**
 * Closed surfaces of genus 2: octagons of the hyperbolic plane whose opposite sides are glued. The octagon looks
 * the same after a quarter turn; one number says how much farther out every second corner lies. Points are given
 * in the disc that keeps angles.
 */
export type Point = readonly [number, number];

const sum = ([a, b]: Point, [c, d]: Point): Point => {
  // (z + c) / (1 + conj(c) z): the motion that takes 0 to c.
  const [x, y] = [a + c, b + d];
  const [u, v] = [1 + a * c + b * d, b * c - a * d];
  const size = u * u + v * v;
  return [(x * u + y * v) / size, (y * u - x * v) / size];
};
const minus = ([x, y]: Point): Point => [-x, -y];

/** The angle at a between the ways to b and to c. */
function angle(a: Point, b: Point, c: Point): number {
  const [p, q] = [sum(b, minus(a)), sum(c, minus(a))];
  return Math.abs(Math.atan2(p[0] * q[1] - p[1] * q[0], p[0] * q[0] + p[1] * q[1]));
}
/** The point halfway from a to b. */
function middle(a: Point, b: Point): Point {
  const way = sum(b, minus(a));
  const r = Math.hypot(...way);
  const half = r ? (1 - Math.sqrt(1 - r * r)) / (r * r) : 0;
  return sum([way[0] * half, way[1] * half], a);
}

/** The corners of the octagon, whose angles add up to a full turn; the even ones lie at `far` in the disc. */
export function octagon(far: number): Point[] {
  const corners = (near: number) =>
    Array.from({ length: 8 }, (_, i): Point => {
      const [r, a] = [i % 2 ? near : far, (Math.PI * i) / 4];
      return [r * Math.cos(a), r * Math.sin(a)];
    });
  let [low, high] = [0.05, 0.9999];
  for (let i = 0; i < 60; i++) {
    const half = (low + high) / 2;
    const c = corners(half);
    // Too near, and the angles are too large.
    if (angle(c[0], c[1], c[7]) + angle(c[1], c[0], c[2]) > Math.PI / 2) low = half;
    else high = half;
  }
  return corners(low);
}

/** The four motions, and their inverses, that take a side to the opposite one: each as the point where 0 goes. */
export function pairings(corners: Point[]): Point[] {
  return corners.map((a, i) => {
    const m = middle(a, corners[(i + 1) % 8]);
    // Twice as far.
    return sum(m, m);
  });
}
export const move = (by: Point, p: Point) => sum(p, by);

export interface Mesh {
  points: Point[];
  triangles: [number, number, number][];
  /** For each point, which point of the closed surface it is, and how many there are. */
  own: number[];
  size: number;
}

/** The octagon in 8 * 4^fine triangles, each side halved again and again. */
export function mesh(corners: Point[], fine: number): Mesh {
  const n = 2 ** fine;
  const points: Point[] = [];
  const known = new Map<string, number>();
  const number = (p: Point) => {
    const key = `${Math.round(p[0] * 1e7) + 0},${Math.round(p[1] * 1e7) + 0}`;
    const old = known.get(key);
    if (old !== undefined) return old;
    known.set(key, points.length);
    return points.push(p) - 1;
  };
  let triangles = corners.map((c, i): [number, number, number] => [
    number([0, 0]),
    number(c),
    number(corners[(i + 1) % 8]),
  ]);
  let sides = corners.map((c, i) => [number(c), number(corners[(i + 1) % 8])]);
  for (let step = 1; step < n; step *= 2) {
    const half = (a: number, b: number) => number(middle(points[a], points[b]));
    triangles = triangles.flatMap(([a, b, c]) => {
      const [d, e, f] = [half(a, b), half(b, c), half(c, a)];
      return [
        [a, d, f],
        [d, b, e],
        [f, e, c],
        [d, e, f],
      ] as [number, number, number][];
    });
    sides = sides.map((side) =>
      side.flatMap((p, i) => (i + 1 < side.length ? [p, half(p, side[i + 1])] : [p])),
    );
  }
  // A side is glued to the opposite one, which runs the other way.
  const root = points.map((_, i) => i);
  const find = (i: number): number => (root[i] === i ? i : (root[i] = find(root[i])));
  for (let i = 0; i < 4; i++)
    sides[i].forEach((p, j) => (root[find(p)] = find(sides[i + 4][n - j])));
  const names = new Map<number, number>();
  const own = points.map((_, i) => {
    const r = find(i);
    if (!names.has(r)) names.set(r, names.size);
    return names.get(r)!;
  });
  return { points, triangles, own, size: names.size };
}

/** The area of a triangle: what its angles lack of half a turn. */
export const area = (a: Point, b: Point, c: Point) =>
  Math.PI - angle(a, b, c) - angle(b, c, a) - angle(c, a, b);
