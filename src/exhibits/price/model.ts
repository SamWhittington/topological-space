/** What it costs that several people at places of the plane share one bit: the mean width of their outline. */
export type Point = readonly [number, number];

const minus = (a: Point, b: Point): Point => [a[0] - b[0], a[1] - b[1]];
export const distance = (a: Point, b: Point) => Math.hypot(...minus(a, b));

/** The corners of the outline, one after the other round it. */
export function outline(sites: readonly Point[]): Point[] {
  const sorted = [...sites].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const turn = (o: Point, a: Point, b: Point) =>
    (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (points: Point[]) => {
    const chain: Point[] = [];
    for (const p of points) {
      while (chain.length > 1 && turn(chain.at(-2)!, chain.at(-1)!, p) <= 1e-12) chain.pop();
      chain.push(p);
    }
    return chain.slice(0, -1);
  };
  return sorted.length < 2 ? sorted : [...half(sorted), ...half(sorted.reverse())];
}

/** Half the way round the outline; for two people that is the distance between them. */
export function price(sites: readonly Point[]): number {
  const corners = outline(sites);
  return corners.reduce((sum, p, i) => sum + distance(p, corners[(i + 1) % corners.length]), 0) / 2;
}

/** The ends of the shadow that all of them throw on a line in this direction. */
export function shadow(sites: readonly Point[], angle: number): [low: number, high: number] {
  const at = sites.map(([x, y]) => x * Math.cos(angle) + y * Math.sin(angle));
  return [Math.min(...at), Math.max(...at)];
}

/** The shortest set of wires from person to person that joins them all. */
export function wires(sites: readonly Point[]): [number, number][] {
  const [joined, left] = [[0], sites.map((_, i) => i).slice(1)];
  const tree: [number, number][] = [];
  while (left.length) {
    const [a, b] = joined
      .flatMap((i) => left.map((j): [number, number] => [i, j]))
      .reduce((p, q) =>
        distance(sites[q[0]], sites[q[1]]) < distance(sites[p[0]], sites[p[1]]) ? q : p,
      );
    tree.push([a, b]);
    joined.push(b);
    left.splice(left.indexOf(b), 1);
  }
  return tree;
}
export const length = (sites: readonly Point[], tree: readonly [number, number][]) =>
  tree.reduce((sum, [a, b]) => sum + distance(sites[a], sites[b]), 0);

export const MOST = 6;
/** How far from the middle one may stand. */
export const REACH = 1;
const ring = (n: number, r: number): Point[] =>
  Array.from({ length: n }, (_, i) => {
    const angle = Math.PI / 2 + Math.PI / n + (2 * Math.PI * i) / n;
    return [r * Math.cos(angle), r * Math.sin(angle)];
  });
/** People at the corners of a figure with sides 1; two of them one apart. */
export const evenly = (n: number): Point[] =>
  n === 2
    ? [
        [-0.5, 0],
        [0.5, 0],
      ]
    : ring(n, Math.min(REACH, 0.5 / Math.sin(Math.PI / n)));

/** Somebody goes by so much, but not out of the circle. */
export const moved = (sites: readonly Point[], who: number, [x, y]: Point): Point[] =>
  sites.map((p, i) => {
    if (i !== who) return p;
    const to: Point = [p[0] + x, p[1] + y];
    const out = Math.max(1, Math.hypot(...to) / REACH);
    return [to[0] / out, to[1] / out];
  });

export const write = (sites: readonly Point[]) =>
  sites.map((p) => p.map((x) => +x.toFixed(3)).join()).join('_');
export function read(text: string): Point[] | null {
  const sites = text.split('_').map((p) => p.split(',').map(Number) as unknown as Point);
  const right = sites.every((p) => p.length === 2 && Math.hypot(...p) <= REACH + 0.01);
  return right && sites.length > 1 && sites.length <= MOST ? sites : null;
}
