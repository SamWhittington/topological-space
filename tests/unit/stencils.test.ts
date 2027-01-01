import { describe, expect, it } from 'vitest';
import {
  around,
  best,
  bill,
  doubts,
  filled,
  passed,
  progressions,
  read,
  SIZES,
  type Word,
  write,
} from '../../src/exhibits/stencils/model';

/** The tensor of the three wires after the stencils, as entries by what Alice, Bob and Carol see. */
const entries = (words: Word[]) =>
  words.map(([i, j, k]) => [`${k},${i}`, `${i},${j}`, `${j},${k}`]);
const price = (n: number, stencils: boolean[][]) => {
  const { cost, shared } = bill(passed(n, stencils));
  return cost / shared;
};

describe('three stencils', () => {
  it('leave a shared label exactly when nobody is in doubt', () => {
    for (const n of SIZES) {
      const words = passed(n, best(n));
      expect(doubts(n, words)).toEqual([]);
      // Everyone's index names the word: the table is that of a shared label.
      for (const who of [0, 1, 2])
        expect(new Set(entries(words).map((e) => e[who])).size).toBe(words.length);
    }
    const all = passed(3, filled(3, true));
    expect(all).toHaveLength(27);
    expect(doubts(3, all)).toHaveLength(27);
  });

  it('bring a shared bit below two bits of wire with three values, and six words are the most', () => {
    const words = passed(3, best(3));
    expect(words).toHaveLength(6);
    expect(price(3, best(3))).toBeCloseTo((3 * Math.log2(3)) / Math.log2(6), 12);
    expect(price(3, best(3))).toBeLessThan(1.84);
    // All sets of seven words of which no two look alike to anyone: always something else slips through.
    const cells: Word[] = Array.from({ length: 27 }, (_, x) => [
      Math.floor(x / 9),
      Math.floor(x / 3) % 3,
      x % 3,
    ]);
    const alike = (a: Word, b: Word) => a.filter((x, i) => x === b[i]).length >= 2;
    let [sets, good] = [0, 0];
    const grow = (from: number, chosen: Word[]) => {
      if (chosen.length === 7) {
        sets++;
        if (passed(3, around(3, chosen)).length === 7) good++;
        return;
      }
      for (let x = from; x < 27; x++)
        if (!chosen.some((c) => alike(c, cells[x]))) grow(x + 1, [...chosen, cells[x]]);
    };
    grow(0, []);
    expect(sets).toBeGreaterThan(0);
    expect(good).toBe(0);
  });

  it('never cost less than one and a half bits of wire for a shared bit', () => {
    let seed = 7;
    const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let round = 0; round < 3000; round++) {
      const n = 2 + (round % 3);
      // Words at random of which no two look alike, with what slips through.
      const words: Word[] = [];
      for (let x = 0; x < 30; x++) {
        const word = [0, 1, 2].map(() => Math.floor(chance() * n)) as unknown as Word;
        if (!doubts(n, [...words, word]).length) words.push(word);
      }
      const got = passed(n, around(n, words));
      if (doubts(n, got).length || got.length < 2) continue;
      const { wires, cost, shared } = bill(got);
      // At everyone two wires meet, and they must name the word.
      for (const x of [0, 1, 2]) expect(cost - wires[x]).toBeGreaterThan(shared - 1e-9);
      expect(cost / shared).toBeGreaterThan(1.5 - 1e-9);
    }
  });

  it('let equal steps pass, and only these, if the steps hold no progression', () => {
    for (const n of [4, 6, 8]) {
      const words = passed(n, progressions(n));
      expect(words.length).toBeGreaterThan(n);
      for (const [i, j, k] of words) expect(k - j).toBe(j - i);
      expect(doubts(n, words)).toEqual([]);
    }
  });

  it('can be written in an address and read back', () => {
    for (const n of SIZES) expect(read(n, write(best(n)))).toEqual(best(n));
    expect(read(3, 'x')).toBeNull();
  });
});
