import { describe, expect, it } from 'vitest';
import {
  apart,
  device,
  type Lattice,
  LATTICES,
  Photon,
  ring,
} from '../../src/exhibits/hyperbolic/model';

const { octagons, dodecagons, kagome } = LATTICES;
const all: Lattice[] = Object.values(LATTICES);

describe('hyperbolic lattices', () => {
  it('have the sites and couplings of the devices', () => {
    const count = (l: Lattice) => [
      device(l).points.length,
      device(l).links.length,
      device(l).faces.length,
    ];
    expect(count(octagons)).toEqual([48, 56, 9]);
    expect(count(dodecagons)).toEqual([56, 60, 5]);
    expect(count(kagome)).toEqual([56, 80, 9]);
  });

  it('have links of one length, though the picture shows them ever smaller', () => {
    for (const { points, links } of all) {
      const long = links.map(([a, b]) => apart(points[a], points[b]));
      for (const l of long) expect(l).toBeCloseTo(long[0], 5);
    }
    const { points, links } = octagons;
    // Three octagons at a corner: cosh(l / 2) = cos(pi / 8) / sin(pi / 3).
    const half = apart(points[links[0][0]], points[links[0][1]]) / 2;
    expect(Math.cosh(half)).toBeCloseTo(Math.cos(Math.PI / 8) / Math.sin(Math.PI / 3), 9);
  });

  it('are pieces of a tiling: the right number of links at each site, and no hole', () => {
    for (const [{ points, links, faces }, most] of [
      [octagons, 3],
      [dodecagons, 4],
    ] as const) {
      const degree = points.map(() => 0);
      for (const l of links) for (const i of l) degree[i]++;
      expect(Math.max(...degree)).toBe(most);
      const inside = points.flatMap((p, i) => (p[2] < 6 ? [degree[i]] : []));
      expect(inside.every((d) => d === most)).toBe(true);
      expect(points.length - links.length + faces.length).toBe(1);
      expect(points.length).toBeLessThan(2600);
    }
  });

  it('are mostly rim, however large the piece', () => {
    const { faces, points } = octagons;
    const far = faces.map((face) => Math.max(...face.map((i) => points[i][2])));
    for (const reach of [8, 14, 25, 45, 80, 140]) {
      const near = new Map<number, Set<number>>();
      const meet = (a: number, b: number) => near.set(a, (near.get(a) ?? new Set()).add(b));
      faces.forEach((face, k) => {
        if (far[k] < reach)
          face.forEach((a, i) => {
            meet(a, face[(i + 1) % 8]);
            meet(face[(i + 1) % 8], a);
          });
      });
      const rim = [...near.values()].filter(({ size }) => size < 3).length;
      expect(rim / near.size).toBeGreaterThan(0.55);
    }
  });
});

const chance = (psi: Float64Array, i: number) => psi[2 * i] ** 2 + psi[2 * i + 1] ** 2;

describe('a photon', () => {
  it('is somewhere at every time', () => {
    for (const lattice of all) {
      const { now } = new Photon(lattice, [[0, 1]]).run(20);
      expect(lattice.points.reduce((sum, _, i) => sum + chance(now, i), 0)).toBeCloseTo(1, 2);
    }
  });

  it('hops as the matrix of the links says', () => {
    // exp(i A t) by its series, on the smallest device.
    const small = device(dodecagons);
    const n = small.points.length;
    let [term, sum] = [0, 1].map(() =>
      Array.from({ length: n }, (_, i): [number, number] => [i ? 0 : 1, 0]),
    );
    for (let k = 1; k < 60; k++) {
      const next = term.map((): [number, number] => [0, 0]);
      const add = (to: number, from: number) => {
        next[to][0] -= (term[from][1] * 3) / k;
        next[to][1] += (term[from][0] * 3) / k;
      };
      for (const [a, b] of small.links) {
        add(a, b);
        add(b, a);
      }
      term = next;
      sum = sum.map(([x, y], i) => [x + next[i][0], y + next[i][1]]);
    }
    const photon = new Photon(small, [[0, 1]]).run(3 - 1e-9);
    // The number of steps is whole, so the time is a little off.
    expect(photon.time).toBeCloseTo(3.04, 9);
    const at = new Photon(small, [[0, 1]]).run(2.96 - 1e-9);
    sum.forEach(([x, y], i) => {
      const right = x * x + y * y;
      const [low, high] = [chance(at.now, i), chance(photon.now, i)];
      expect(Math.abs((low + high) / 2 - right)).toBeLessThan(0.02);
    });
  });

  it('never leaves a ring of alternating signs where the sites sit on the links', () => {
    for (const face of [0, 5]) {
      const { now } = new Photon(kagome, ring(kagome.faces[face])).run(40);
      const kept = kagome.faces[face].reduce((sum, i) => sum + chance(now, i), 0);
      expect(kept).toBeCloseTo(1, 3);
    }
    const loose = new Photon(octagons, ring(octagons.faces[0])).run(40).now;
    expect(octagons.faces[0].reduce((sum, i) => sum + chance(loose, i), 0)).toBeLessThan(0.3);
  });
});
