import { describe, expect, it } from 'vitest';
import { elements } from '../../src/maths/cell';
import {
  apply,
  distance,
  dot,
  invert,
  multiply,
  ORIGIN,
  sn,
  translation,
  unit,
  type Vec,
} from '../../src/maths/geometry';
import { ABOUT } from '../../src/exhibits/universe/claims';
import { cell, type SpaceId, SPACES } from '../../src/maths/spaces';

/**
 * Volumes and cells from the literature: the sphere has volume 2 pi^2; Weeks and Meyerhoff by SnapPy;
 * Seifert-Weber by its Coxeter tetrahedra [5,3,5], 120 of volume 0.0933255395...
 */
const KNOWN: Record<SpaceId, { volume: number; faces: number; edges: number; corners: number }> = {
  torus: { volume: 8, faces: 6, edges: 12, corners: 8 },
  quarter: { volume: 8, faces: 6, edges: 12, corners: 8 },
  wendt: { volume: 4 * Math.SQRT2, faces: 12, edges: 24, corners: 14 },
  quaternion: { volume: (2 * Math.PI ** 2) / 8, faces: 6, edges: 12, corners: 8 },
  octahedral: { volume: (2 * Math.PI ** 2) / 24, faces: 8, edges: 12, corners: 6 },
  poincare: { volume: (2 * Math.PI ** 2) / 120, faces: 12, edges: 30, corners: 20 },
  seifert: { volume: 120 * 0.0933255395, faces: 12, edges: 30, corners: 20 },
  weeks: { volume: 0.9427073627769277, faces: 18, edges: 42, corners: 26 },
  meyerhoff: { volume: 0.9813688288922321, faces: 16, edges: 30, corners: 16 },
};

/** Volume of the ball of radius r, per unit of solid angle. */
const ball = (k: number, r: number) =>
  k > 0
    ? (r - Math.sin(r) * Math.cos(r)) / 2
    : k < 0
      ? (Math.sinh(r) * Math.cosh(r) - r) / 2
      : r ** 3 / 3;

describe.each(SPACES)('the cell of %s', (id) => {
  const { k, faces, edges, inradius, circumradius } = cell(id);
  const known = KNOWN[id];

  it('has the faces, edges and corners of the literature', () => {
    const corners: Vec[] = [];
    for (const p of edges.flatMap((e) => e.ends))
      if (corners.every((q) => distance(k, p, q) > 1e-6)) corners.push(p);
    expect([faces.length, edges.length, corners.length]).toEqual([
      known.faces,
      known.edges,
      known.corners,
    ]);
  });

  it('has the volume of the manifold, so that no element of the group is missing', () => {
    const [n, turn] = [40_000, Math.PI * (3 - Math.sqrt(5))];
    let sum = 0;
    for (let i = 0; i < n; i++) {
      const z = 1 - (2 * i + 1) / n;
      const v: Vec = [
        Math.sqrt(1 - z * z) * Math.cos(turn * i),
        Math.sqrt(1 - z * z) * Math.sin(turn * i),
        z,
        0,
      ];
      const t = Math.min(
        ...faces.map(({ plane }) => -plane[3] / dot(plane, v)).filter((s) => s > 0),
      );
      sum += ball(k, k > 0 ? Math.atan(t) : k < 0 ? Math.atanh(t) : t);
    }
    expect((sum * 4 * Math.PI) / n / known.volume).toBeCloseTo(1, 3);
  });

  it('is described with that volume', () => {
    expect(ABOUT[id].volume / known.volume).toBeCloseTo(1, 6);
  });

  it('glues its faces in pairs by isometries', () => {
    for (const { plane, glue } of faces) {
      // The plane, carried by the glueing, is that of another face, seen from the other side.
      const image = apply(transposed(invert(k, glue)), plane);
      const partner = faces.find((f) => f.plane.every((x, i) => Math.abs(x + image[i]) < 1e-9))!;
      const round = multiply(glue, partner.glue);
      round.forEach((row, i) => row.forEach((x, j) => expect(x).toBeCloseTo(i === j ? 1 : 0, 9)));
    }
  });

  it('closes up around every edge: the angles add up to a full turn', () => {
    const angle = edges.reduce((sum, { product }) => sum + Math.PI - Math.acos(product), 0);
    // The Euler number of a closed 3-manifold is 0: corners - edges + faces/2 - 1, counted in the quotient.
    const classes = orbits(edges.map((e) => middle(e.ends)));
    expect(angle / (2 * Math.PI)).toBeCloseTo(classes, 6);
    const corners = orbits(edges.flatMap((e) => e.ends));
    expect(corners - classes + faces.length / 2 - 1).toBe(0);
  });

  it('measures the distance to an edge by the planes that meet in it', () => {
    const p = apply(translation(k, unit(0, [1, 2, 3, 0]), inradius / 2), ORIGIN);
    for (const { ends, faces: pair, product } of edges) {
      for (const q of ends) for (const i of pair) expect(dot(faces[i].plane, q)).toBeCloseTo(0, 9);
      // The nearest point of the line, found by search.
      let [low, high] = k > 0 ? [-1, 2] : [-9, 10];
      for (let i = 0; i < 200; i++) {
        const [u, v] = [low + (high - low) / 3, high - (high - low) / 3];
        if (distance(k, p, onLine(...ends, u)) < distance(k, p, onLine(...ends, v))) high = v;
        else low = u;
      }
      const [x, y] = pair.map((i) => dot(faces[i].plane, p));
      const square = (x * x + y * y - 2 * product * x * y) / (1 - product ** 2);
      expect(Math.sqrt(square)).toBeCloseTo(sn(k, distance(k, p, onLine(...ends, low))), 6);
    }
  });

  it('lies between its two radii', () => {
    expect(inradius).toBeLessThan(circumradius);
    for (const { plane } of faces) expect(plane[3]).toBeLessThan(0);
  });

  function onLine(a: Vec, b: Vec, s: number): Vec {
    const length = distance(k, a, b);
    if (!k) return a.map((x, i) => x + s * (b[i] - x)) as unknown as Vec;
    return a.map(
      (x, i) => (sn(k, (1 - s) * length) * x + sn(k, s * length) * b[i]) / sn(k, length),
    ) as unknown as Vec;
  }
  function middle([a, b]: [Vec, Vec]) {
    return onLine(a, b, 0.5);
  }
  /** How many points these are in the manifold. */
  function orbits(points: Vec[]): number {
    const seen: Vec[] = [];
    const near = (p: Vec) => seen.some((q) => distance(k, p, q) < 1e-6);
    let count = 0;
    for (const p of points) {
      if (near(p)) continue;
      count++;
      const queue = [p];
      seen.push(p);
      for (const q of queue)
        for (const { plane, glue } of faces) {
          const image = apply(glue, q);
          if (Math.abs(dot(plane, q)) > 1e-7 || near(image)) continue;
          seen.push(image);
          queue.push(image);
        }
    }
    return count;
  }
});

const transposed = (a: ReturnType<typeof invert>) =>
  a.map((_, i) => a.map((row) => row[i])) as unknown as typeof a;

describe('groups', () => {
  it.each([
    ['quaternion', 8],
    ['octahedral', 24],
    ['poincare', 120],
  ] as const)('of %s has order %d', (id, order) => {
    const { k, faces } = cell(id);
    expect(
      elements(
        k,
        faces.map((f) => f.glue),
        Math.PI,
      ),
    ).toHaveLength(order);
  });

  it('of the Poincare space has the distances of the binary icosahedral group', () => {
    const { k, faces } = cell('poincare');
    const count = new Map<number, number>();
    for (const g of elements(
      k,
      faces.map((f) => f.glue),
      Math.PI,
    )) {
      const d = Math.round((distance(k, ORIGIN, apply(g, ORIGIN)) * 180) / Math.PI);
      count.set(d, (count.get(d) ?? 0) + 1);
    }
    expect(Object.fromEntries(count)).toEqual({
      0: 1,
      36: 12,
      60: 20,
      72: 12,
      90: 30,
      108: 12,
      120: 20,
      144: 12,
      180: 1,
    });
  });
});
