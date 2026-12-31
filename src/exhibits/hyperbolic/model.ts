/**
 * Lattices of the hyperbolic plane that have been built from superconducting resonators, and a photon that
 * hops on them. Points are (x, y, w) with w^2 - x^2 - y^2 = 1.
 */
export type Point = readonly [number, number, number];

export interface Lattice {
  points: Point[];
  links: [number, number][];
  /** The sites round each face, in order. */
  faces: number[][];
  /** So many sites, the first ones, are those of the device. */
  built: number;
}

const inner = (a: Point, b: Point) => a[0] * b[0] + a[1] * b[1] - a[2] * b[2];
export const apart = (a: Point, b: Point) => Math.acosh(Math.max(1, -inner(a, b)));

/** The mirror image of p in the line through a and b. */
function mirror(p: Point, a: Point, b: Point): Point {
  const n: Point = [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    -(a[0] * b[1] - a[1] * b[0]),
  ];
  const s = (2 * inner(p, n)) / inner(n, n);
  return [p[0] - s * n[0], p[1] - s * n[1], p[2] - s * n[2]];
}

/** The point halfway, or the middle of many. */
function middle(points: Point[]): Point {
  const sum = [0, 1, 2].map((i) => points.reduce((total, p) => total + p[i], 0));
  const size = Math.sqrt(sum[2] ** 2 - sum[0] ** 2 - sum[1] ** 2);
  return [sum[0] / size, sum[1] / size, sum[2] / size];
}

/** The number of a point, by where it is. */
function register() {
  const known = new Map<string, number>();
  const points: Point[] = [];
  return {
    points,
    number(p: Point): number {
      // By its place in the disc, where all of them lie well apart.
      const key = [p[0], p[1]].map((x) => Math.round((x / (1 + p[2])) * 3e4) + 0).join();
      const old = known.get(key);
      if (old !== undefined) return old;
      known.set(key, points.length);
      return points.push(p) - 1;
    },
  };
}

/** Faces with p corners, q at each corner, as far as w = `reach` from the middle; first those that `first` picks. */
function tiling(p: number, q: number, reach: number, first: (centre: Point) => boolean): Lattice {
  // The corner of a triangle with the angles pi / p, pi / q and a right one.
  const w = 1 / (Math.tan(Math.PI / p) * Math.tan(Math.PI / q));
  const r = Math.sqrt(w * w - 1);
  const start = Array.from({ length: p }, (_, i): Point => {
    const angle = (2 * Math.PI * (i + 0.5)) / p;
    return [r * Math.cos(angle), r * Math.sin(angle), w];
  });
  const seen = register();
  const all: { corners: Point[]; centre: Point }[] = [];
  const add = (corners: Point[]) => {
    const centre = middle(corners);
    const before = seen.points.length;
    if (centre[2] < reach && seen.number(centre) === before) all.push({ corners, centre });
  };
  add(start);
  for (const { corners } of all)
    corners.forEach((a, i) => {
      const b = corners[(i + 1) % p];
      add(corners.map((c) => mirror(c, a, b)));
    });

  const sites = register();
  const links = new Map<string, [number, number]>();
  const [ahead, rest] = [all.filter((f) => first(f.centre)), all.filter((f) => !first(f.centre))];
  const faces = ahead.map((f) => f.corners.map(sites.number));
  const built = sites.points.length;
  faces.push(...rest.map((f) => f.corners.map(sites.number)));
  for (const face of faces)
    face.forEach((a, i) => {
      const b = face[(i + 1) % p];
      links.set([a, b].sort((x, y) => x - y).join(), [a, b]);
    });
  return { points: sites.points, links: [...links.values()], faces, built };
}

/** A site on every link, linked where the links meet. */
function onLinks({ points, links, faces, built }: Lattice): Lattice {
  const ours = ([a, b]: [number, number]) => a < built && b < built;
  const sorted = [...links.filter(ours), ...links.filter((l) => !ours(l))];
  const at = new Map(sorted.map(([a, b], i) => [Math.min(a, b) + ',' + Math.max(a, b), i]));
  const near = points.map((): number[] => []);
  sorted.forEach((l, i) => l.forEach((point) => near[point].push(i)));
  return {
    points: sorted.map(([a, b]) => middle([points[a], points[b]])),
    links: near.flatMap((all) =>
      all.flatMap((a, i) => all.slice(0, i).map((b): [number, number] => [a, b])),
    ),
    faces: faces.map((face) =>
      face.map((a, i) => {
        const b = face[(i + 1) % face.length];
        return at.get(Math.min(a, b) + ',' + Math.max(a, b))!;
      }),
    ),
    built: links.filter(ours).length,
  };
}

/** A face and all that share an edge with it. */
const octagons = tiling(8, 3, 60, (c) => c[2] < 3);
/** A face and four that touch it at every third corner. */
const dodecagons = tiling(12, 4, 160, (c) => {
  const angle = (Math.atan2(c[1], c[0]) * 12) / (2 * Math.PI) - 0.5;
  const third = Math.abs(angle / 3 - Math.round(angle / 3)) < 1e-6;
  return c[2] < 1.1 || (third && c[2] < 30);
});

export const LATTICES = { octagons, dodecagons, kagome: onLinks(octagons) };
export type LatticeId = keyof typeof LATTICES;

/** Only the sites of the device. */
export const device = ({ points, links, faces, built }: Lattice): Lattice => ({
  points: points.slice(0, built),
  links: links.filter((l) => l.every((i) => i < built)),
  faces: faces.filter((f) => f.every((i) => i < built)),
  built,
});

export const STEP = 0.08;

/** The state of a photon that hops: i psi' = - (sum over the neighbours). By site: real and imaginary part. */
export class Photon {
  time = 0;
  now: Float64Array;
  private last: Float64Array;

  constructor(
    private readonly lattice: Lattice,
    /** The sites where it is at first, with their signs. */
    start: readonly (readonly [site: number, sign: number])[],
  ) {
    [this.now, this.last] = [0, 1].map(() => new Float64Array(2 * lattice.points.length));
    const each = 1 / Math.sqrt(start.length);
    for (const [site, sign] of start) this.now[2 * site] = this.last[2 * site] = sign * each;
    // Half a step back twice, to second order.
    const [first, second] = [this.hop(this.now), this.hop(this.hop(this.now))];
    for (let i = 0; i < first.length; i += 2) {
      this.last[i] += STEP * first[i + 1] - (STEP ** 2 / 2) * second[i];
      this.last[i + 1] += -STEP * first[i] - (STEP ** 2 / 2) * second[i + 1];
    }
  }

  private hop(psi: Float64Array): Float64Array {
    const sum = new Float64Array(psi.length);
    for (const [a, b] of this.lattice.links) {
      sum[2 * a] += psi[2 * b];
      sum[2 * a + 1] += psi[2 * b + 1];
      sum[2 * b] += psi[2 * a];
      sum[2 * b + 1] += psi[2 * a + 1];
    }
    return sum;
  }

  /** psi' = i A psi, by a leap of two steps over the middle. */
  step(): void {
    const { now, last } = this;
    const sum = this.hop(now);
    for (let i = 0; i < now.length; i += 2) {
      last[i] -= 2 * STEP * sum[i + 1];
      last[i + 1] += 2 * STEP * sum[i];
    }
    [this.now, this.last] = [last, now];
    this.time += STEP;
  }

  run(until: number): this {
    while (this.time < until) this.step();
    return this;
  }
}

/** Round a face, with signs that alternate. */
export const ring = (face: number[]) => face.map((site, i) => [site, i % 2 ? -1 : 1] as const);
