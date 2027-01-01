import { describe, expect, it } from 'vitest';
import {
  distance,
  evenly,
  length,
  moved,
  outline,
  type Point,
  price,
  read,
  shadow,
  wires,
  write,
} from '../../src/exhibits/price/model';
import { best, bill, passed } from '../../src/exhibits/stencils/model';

let seed = 11;
const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const normal = () => Math.sqrt(-2 * Math.log(chance())) * Math.cos(2 * Math.PI * chance());
const some = (n: number): Point[] =>
  Array.from({ length: n }, () => [1.4 * chance() - 0.7, 1.4 * chance() - 0.7] as const);

describe('the price of a shared bit', () => {
  it('is the average shadow, so scaled that a wire costs its length', () => {
    for (const n of [2, 3, 4, 6, 9]) {
      const sites = some(n);
      let sum = 0;
      for (let i = 0; i < 20000; i++) {
        const [low, high] = shadow(sites, (Math.PI * i) / 20000);
        sum += high - low;
      }
      expect(((sum / 20000) * Math.PI) / 2).toBeCloseTo(price(sites), 6);
    }
    expect(price(evenly(2))).toBeCloseTo(1, 12);
    expect(price(evenly(3))).toBeCloseTo(1.5, 12);
    expect(price(evenly(4))).toBeCloseTo(2, 12);
  });

  it('is what the papers write with a random vector', () => {
    const sites = some(5);
    let sum = 0;
    const many = 400000;
    for (let i = 0; i < many; i++) {
      const [x, y] = [normal(), normal()];
      sum += Math.max(...sites.map((p) => p[0] * x + p[1] * y));
    }
    expect((Math.sqrt(2 * Math.PI) * sum) / many).toBeCloseTo(price(sites), 1.9);
  });

  it('does not rise when someone inside the outline gets a copy', () => {
    for (let round = 0; round < 200; round++) {
      const sites = some(4);
      const shares = sites.map(() => chance());
      const all = shares.reduce((a, b) => a + b);
      const inside = [0, 1].map((k) =>
        sites.reduce((sum, p, i) => sum + (shares[i] / all) * p[k], 0),
      ) as unknown as Point;
      expect(price([...sites, inside])).toBeCloseTo(price(sites), 9);
      // And a copy outside costs no more than half the detour.
      const other = some(1)[0];
      const more = price([...sites, other]) - price(sites);
      expect(more).toBeGreaterThan(-1e-12);
      for (const a of sites)
        for (const b of sites)
          expect(more).toBeLessThan(
            (distance(a, other) + distance(other, b) - distance(a, b)) / 2 + 1e-9,
          );
    }
  });

  it('lies below what wires from person to person cost, and is at least the longest distance', () => {
    for (let round = 0; round < 300; round++) {
      const sites = some(2 + (round % 5));
      const tree = wires(sites);
      expect(tree).toHaveLength(sites.length - 1);
      expect(price(sites)).toBeLessThan(length(sites, tree) + 1e-9);
      const longest = Math.max(...sites.flatMap((a) => sites.map((b) => distance(a, b))));
      expect(price(sites)).toBeGreaterThan(longest - 1e-9);
    }
    // On the triangle: two wires 2, the shortest net with a meeting point the root of 3, the price 3/2.
    const three = evenly(3);
    expect(length(three, wires(three))).toBeCloseTo(2, 12);
    expect(three.reduce((sum, p) => sum + Math.hypot(...p), 0)).toBeCloseTo(Math.sqrt(3), 12);
  });

  it('is not undercut by the stencils, wherever the three people stand', () => {
    for (let round = 0; round < 100; round++) {
      const sites = some(3);
      const sides = [0, 1, 2].map((i) => distance(sites[i], sites[(i + 1) % 3]));
      for (const n of [2, 3, 4, 6, 8]) {
        const { wires: bits, shared } = bill(passed(n, best(n)));
        const cost = sides.reduce((sum, side, i) => sum + side * bits[i], 0);
        expect(cost / shared).toBeGreaterThan(price(sites) - 1e-9);
      }
    }
  });

  it('lets somebody go a step, though not out of the circle', () => {
    const sites = evenly(3);
    const after = moved(sites, 2, [0.05, 0]);
    expect(after[2][0]).toBeCloseTo(sites[2][0] + 0.05, 12);
    expect(after.slice(0, 2)).toEqual(sites.slice(0, 2));
    expect(Math.hypot(...moved(sites, 0, [-3, 0])[0])).toBeCloseTo(1, 12);
    expect(read(write(moved(sites, 0, [-3, 0])))).not.toBeNull();
  });

  it('can be written in an address and read back', () => {
    const sites = evenly(5);
    read(write(sites))!.forEach((p, i) => expect(distance(p, sites[i])).toBeLessThan(0.001));
    expect(read('5,5_0,0')).toBeNull();
    expect(
      outline([
        [0, 0],
        [1, 0],
        [0.5, 0],
      ]),
    ).toHaveLength(2);
  });
});
