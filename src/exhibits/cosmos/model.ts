/**
 * Two polytopes of the hexagon. A facet of the associahedron is a chord c, with X_c >= 0, and the X_c obey
 *
 *     X(i, j) + X(i+1, j+1) - X(i, j+1) - X(i+1, j) = 1.
 *
 * The cosmohedron cuts it further, for every set C of chords that do not cross: the sum of X_c over C is at
 * least the sum of (6 - number of sides)^2 over the polygons into which C cuts the hexagon, times a depth.
 */
export type Chord = readonly [number, number];
export type Triple = readonly [number, number, number];
/** What is inside has n . x + b >= 0. */
export interface Facet {
  chords: Chord[];
  n: Triple;
  b: number;
}

const N = 6;

/** X of a chord as a, b, c, d in a X13 + b X14 + c X15 + d. */
function height(i: number, j: number): number[] {
  const [a, b] = i < j ? [i, j] : [j, i];
  if (b - a < 2 || b - a > N - 2) return [0, 0, 0, 0];
  if (a === 1) return [0, 1, 2, 3].map((k) => (k === b - 3 ? 1 : 0));
  // From the rule, one step back at both ends: X(a, b) = 1 + X(a-1, b) + X(a, b-1) - X(a-1, b-1).
  const [p, q, r] = [height(a - 1, b), height(a, b - 1), height(a - 1, b - 1)];
  return p.map((x, k) => x + q[k] - r[k] + (k === 3 ? 1 : 0));
}

const CHORDS: Chord[] = [];
for (let i = 1; i <= N; i++)
  for (let j = i + 2; j <= N; j++) if (j - i <= N - 2) CHORDS.push([i, j]);

const cross = ([a, b]: Chord, [c, d]: Chord) =>
  (a < c && c < b && b < d) || (c < a && a < d && d < b);

/** All sets of chords that do not cross, but the empty one. */
export const SETS: Chord[][] = CHORDS.reduce<Chord[][]>(
  (sets, c) => [
    ...sets,
    ...sets.filter((set) => !set.some((d) => cross(c, d))).map((set) => [...set, c]),
  ],
  [[]],
).slice(1);

/** The numbers of sides of the polygons into which chords cut the hexagon. */
export function pieces(chords: Chord[]): number[] {
  let polygons = [Array.from({ length: N }, (_, i) => i + 1)];
  for (const [a, b] of chords)
    polygons = polygons.flatMap((p) => {
      const [i, j] = [p.indexOf(a), p.indexOf(b)].sort((x, y) => x - y);
      return i < 0 ? [p] : [p.slice(i, j + 1), [...p.slice(j), ...p.slice(0, i + 1)]];
    });
  return polygons.map((p) => p.length);
}

const dot = (a: Triple, b: Triple) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const mix = (a: Triple, b: Triple, t: number): Triple => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

/** The polygon of each facet, in the order of the facets; empty where it is cut away. */
export function polygons(facets: Facet[]): Triple[][] {
  const FAR = 40;
  /** What only touches does not cut. */
  const TOUCH = 1e-9;

  return facets.map(({ n, b }, i) => {
    // A large square in the plane, cut by all the others.
    const least = n.map(Math.abs).indexOf(Math.min(...n.map(Math.abs)));
    const e = [0, 1, 2].map((k) => (k === least ? 1 : 0)) as unknown as Triple;
    const u: Triple = [
      n[1] * e[2] - n[2] * e[1],
      n[2] * e[0] - n[0] * e[2],
      n[0] * e[1] - n[1] * e[0],
    ];
    const v: Triple = [
      n[1] * u[2] - n[2] * u[1],
      n[2] * u[0] - n[0] * u[2],
      n[0] * u[1] - n[1] * u[0],
    ];
    const corner = (s: number, t: number): Triple => {
      const [x, y, z] = [0, 1, 2].map((k) => (-b * n[k]) / dot(n, n) + FAR * (s * u[k] + t * v[k]));
      return [x, y, z];
    };
    let polygon = [corner(1, 1), corner(-1, 1), corner(-1, -1), corner(1, -1)];
    for (const [j, other] of facets.entries()) {
      if (j === i || !polygon.length) continue;
      const side = polygon.map((p) => dot(other.n, p) + other.b);
      polygon = polygon.flatMap((p, k) => {
        const l = (k + 1) % polygon.length;
        const kept = side[k] > -TOUCH ? [p] : [];
        const crossed = side[k] > -TOUCH !== side[l] > -TOUCH;
        return crossed ? [...kept, mix(p, polygon[l], side[k] / (side[k] - side[l]))] : kept;
      });
    }
    // Corners that fell together count once.
    const apart = polygon.filter((p, k) => {
      const q = polygon[(k + 1) % polygon.length];
      return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) > 1e-7;
    });
    return apart.length > 2 ? apart : [];
  });
}

const raw = (chords: Chord[], depth: number): Facet => {
  const sum = [0, 1, 2, 3].map((k) => chords.reduce((total, [i, j]) => total + height(i, j)[k], 0));
  const cut = pieces(chords).reduce((total, sides) => total + (N - sides) ** 2, 0);
  return { chords, n: [sum[0], sum[1], sum[2]], b: sum[3] - depth * cut };
};

/** The linear map after which the corners of the associahedron are spread alike in all directions. */
const { middle, spread } = (() => {
  const corners = polygons(SETS.filter((set) => set.length === 1).map((set) => raw(set, 0))).flat();
  const mean = [0, 1, 2].map((k) => corners.reduce((sum, p) => sum + p[k], 0) / corners.length);
  const c = [0, 1, 2].map((i) =>
    [0, 1, 2].map(
      (j) =>
        corners.reduce((sum, p) => sum + (p[i] - mean[i]) * (p[j] - mean[j]), 0) / corners.length,
    ),
  );
  // Cholesky's root of their covariance.
  const a = Math.sqrt(c[0][0]);
  const [d, e] = [c[1][0] / a, c[2][0] / a];
  const f = Math.sqrt(c[1][1] - d * d);
  const g = (c[2][1] - d * e) / f;
  return {
    middle: mean,
    spread: [
      [a, 0, 0],
      [d, f, 0],
      [e, g, Math.sqrt(c[2][2] - e * e - g * g)],
    ],
  };
})();

/** The facets for a depth of the cuts, with normals of length one. */
export function facets(depth: number): Facet[] {
  return SETS.map((set) => {
    const { chords, n, b } = raw(set, depth);
    const m = [0, 1, 2].map((k) => n.reduce((sum, x, i) => sum + x * spread[i][k], 0));
    const size = Math.hypot(...m);
    const shift = n.reduce((sum, x, i) => sum + x * middle[i], b);
    return { chords, n: [m[0] / size, m[1] / size, m[2] / size], b: shift / size };
  });
}

/** Not far from here the first facets are cut away again. */
export const DEEPEST = 0.045;
