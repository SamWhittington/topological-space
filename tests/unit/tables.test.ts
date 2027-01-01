import { describe, expect, it } from 'vitest';
import {
  agree,
  type Cell,
  mostOfPairs,
  nameable,
  pairs,
  priceOfAgree,
  rank,
  unfolded,
} from '../../src/exhibits/tables/model';
import { evenly, price } from '../../src/exhibits/price/model';

describe('two tables', () => {
  it('have the same rank, whoever is set against the other two', () => {
    for (const d of [2, 3, 7, 20, 64])
      for (const who of [0, 1, 2]) {
        expect(rank(agree(d), who, d)).toBe(d);
        expect(
          rank(
            pairs(d).map(({ cell }) => cell),
            who,
            d,
          ),
        ).toBe(d);
      }
    // The elimination does find less where there is less.
    const same: Cell[] = [0, 1, 2].flatMap((i) => [0, 1].map((j): Cell => [i, j, 0]));
    expect(rank(same, 0, 3)).toBe(1);
  });

  it('differ in price from 25 values on, and by as much as one likes', () => {
    // A label costs half the way round, and three alternatives add that much for the choice among three.
    const round = price(evenly(3));
    for (const d of [2, 24, 25, 64, 4096]) {
      expect(priceOfAgree(d)).toBeCloseTo(round * Math.log2(d), 12);
      // The sum rule: the three wires of length 1, each with d - 1 values, in separate blocks.
      const sum = [1, 1, 1].reduce((s) => s + 2 ** (Math.log2(d - 1) / round), 0);
      expect(mostOfPairs(d)).toBeCloseTo(round * Math.log2(sum), 9);
    }
    for (let d = 2; d < 200; d++) expect(mostOfPairs(d) < priceOfAgree(d)).toBe(d >= 25);
    expect(priceOfAgree(4096) - mostOfPairs(4096)).toBeGreaterThan(3.62);
    expect(priceOfAgree(2 ** 40) - mostOfPairs(2 ** 40)).toBeGreaterThan(17);
  });

  it('show why averages of ranks are no price: on a square two alternatives do not add up', () => {
    // Ranks across the two cuts of a wire along one side and of one along the other, and of both as alternatives.
    const mean = ([a, b]: number[]) => Math.sqrt(a * b);
    const [one, other] = [
      [2, 1],
      [1, 2],
    ];
    const both = one.map((r, i) => r + other[i]);
    expect(mean(both)).toBe(3);
    expect(mean(one) + mean(other)).toBeCloseTo(2 * Math.SQRT2, 12);
  });

  it('let everyone name the most if the three stand aside equally often', () => {
    const third = nameable([1 / 3, 1 / 3, 1 / 3]);
    expect(third).toBeCloseTo(Math.log2(3) - 2 / 3, 12);
    expect(third).toBeCloseTo(0.918, 3);
    for (let i = 0; i <= 200; i++)
      for (let j = 0; i + j <= 200; j++)
        expect(nameable([i / 200, j / 200, 1 - (i + j) / 200])).toBeLessThan(third + 1e-12);
    // Patterns with a third of the places marked, for each place.
    let bits = 0;
    for (let k = 1; k <= 1000; k++) bits += Math.log2((2000 + k) / k);
    expect(bits / 3000).toBeCloseTo(third, 2);
    // With two values the table has three beads, in each of which one person differs from the other two.
    expect(pairs(2).map(({ cell }) => cell)).toEqual([
      [0, 1, 1],
      [1, 0, 1],
      [1, 1, 0],
    ]);
  });

  it('unfold with one entry in every column', () => {
    for (const who of [0, 1, 2]) {
      const cells = pairs(9).map(({ cell }) => cell);
      const { columns, place } = unfolded(cells, who);
      expect(columns).toBe(cells.length);
      expect(new Set(cells.map((c) => place(c).column)).size).toBe(cells.length);
    }
  });
});
