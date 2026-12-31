import { describe, expect, it } from 'vitest';
import {
  DEEPEST,
  facets,
  pieces,
  polygons,
  SETS,
  type Triple,
} from '../../src/exhibits/cosmos/model';

function count(depth: number) {
  const faces = polygons(facets(depth)).filter((p) => p.length);
  const key = (p: Triple) => p.map((x) => Math.round(x * 1e5) + 0).join();
  const corners = new Set(faces.flatMap((p) => p.map(key)));
  return [faces.length, faces.reduce((sum, p) => sum + p.length, 0) / 2, corners.size];
}

describe('the polytopes of the hexagon', () => {
  it('have a facet for each set of chords that do not cross', () => {
    // 9 chords, 21 pairs and 14 triangulations.
    expect([1, 2, 3].map((k) => SETS.filter((s) => s.length === k).length)).toEqual([9, 21, 14]);
    for (const set of SETS) {
      expect(pieces(set)).toHaveLength(set.length + 1);
      expect(pieces(set).reduce((sum, sides) => sum + sides - 2, 0)).toBe(4);
    }
  });

  it('start as the associahedron: six pentagons and three squares', () => {
    expect(count(0)).toEqual([9, 21, 14]);
    const sides = polygons(facets(0)).flatMap((p) => (p.length ? [p.length] : []));
    expect(sides.sort()).toEqual([4, 4, 4, 5, 5, 5, 5, 5, 5]);
  });

  it('become the cosmohedron as soon as they are cut: 44 facets, 114 edges, 72 corners', () => {
    for (const share of [0.01, 0.2, 0.5, 0.8, 1])
      expect(count(DEEPEST * share), `${share}`).toEqual([44, 114, 72]);
  });
});
