import { describe, expect, it } from 'vitest';
import {
  DIGITS,
  fewest,
  impostor,
  leastShare,
  plates,
  rank,
  readAs,
  roundingError,
  ROWS,
  type Table,
} from '../../src/exhibits/small/model';

const numbers = ({ whole, places }: Table) =>
  whole.map((row) => row.map((x) => Number(x) / 2 ** places));
const identity = (r: number) =>
  Array.from({ length: r }, (_, i) => Array.from({ length: r }, (_, j) => +(i === j)));
const all: [number, number][] = [];
for (let r = ROWS[0]; r <= ROWS[1]; r++)
  for (let q = DIGITS[0]; q <= DIGITS[1]; q++) all.push([r, q]);

describe('a table that is small in two ways off its diagonal', () => {
  it('has rank one, and reads as the identity when both kinds of small are dropped', () => {
    for (const [r, q] of all) {
      const table = impostor(r, q);
      expect(rank(table)).toBe(1);
      const seen = readAs(table, q, true, true);
      expect(numbers(seen)).toEqual(identity(r));
      expect(rank(seen)).toBe(r);
    }
    expect(numbers(impostor(2, 6))).toEqual([
      [1, 64],
      [1 / 64, 1],
    ]);
  });

  it('does not pass for the identity if only one kind of small is dropped', () => {
    for (const [r, q] of all)
      for (const [rounds, wraps] of [
        [true, false],
        [false, true],
      ]) {
        const seen = readAs(impostor(r, q), q, rounds, wraps);
        expect(numbers(seen)).not.toEqual(identity(r));
        // Though its rank looks full already.
        expect(rank(seen)).toBe(r);
      }
  });

  it('pays for each lost row with binary places, just as much as the theorem asks', () => {
    for (const [r, q] of all) {
      const { places } = impostor(r, q);
      const least = leastShare(q, places, roundingError(r, q));
      expect(1 / r).toBeGreaterThanOrEqual(least);
      // And no better bound is possible: the two meet as q grows.
      if (q >= 5) expect(least * r).toBeGreaterThan(0.98);
      expect(places).toBe(q * (r - 1));
    }
  });

  it('has a determinant that its twos hold up and its size holds down', () => {
    /** The determinant of whole numbers by the first row. */
    const det = (m: bigint[][]): bigint =>
      m.length
        ? m[0].reduce(
            (sum, x, j) =>
              sum + (j % 2 ? -x : x) * det(m.slice(1).map((row) => row.filter((_, k) => k !== j))),
            0n,
          )
        : 1n;
    for (const [r, q] of all) {
      const table = impostor(r, q);
      // With the whole turns taken out, only what rounding loses is between the table and the identity.
      const B = readAs(table, q, false, true);
      const D = det(B.whole);
      const one = 2n ** BigInt(table.places * r);
      const { low, high } = plates(r, q, table.places);
      expect(low).toBe(0);
      expect(D).toBe(one);
      expect(Math.log2(Number(D) / Number(one))).toBeLessThanOrEqual(high);
      // For q of 3 or more no fewer places will do.
      if (q > 2) expect(fewest(r, q)).toBe(q * (r - 1));
      expect(fewest(r, q)).toBeLessThanOrEqual(q * (r - 1));
    }
    expect(fewest(4, 3)).toBe(9);
    // Any table of rank one with b binary places, and whole turns at random: the determinant has all those twos.
    let seed = 17;
    const chance = (n: number) => (seed = (seed * 16807) % 2147483647) % n;
    for (let round = 0; round < 400; round++) {
      const [r, q, b] = [2 + (round % 3), 1 + chance(4), chance(6)];
      const [u, v] = [0, 1].map(() => Array.from({ length: r }, () => BigInt(chance(15) - 7)));
      const B = u.map((x) =>
        v.map((y) => x * y + BigInt(chance(9) - 4) * 2n ** BigInt(q) * 2n ** BigInt(b)),
      );
      // B times 2^b is whole; its determinant is D times 2^(b r).
      const twos = BigInt(Math.max(0, q * (r - 1) - b + b * r));
      expect(det(B) % 2n ** twos).toBe(0n);
    }
  });

  it('keeps full rank if it differs from the identity by even numbers only', () => {
    let seed = 5;
    const chance = () => (seed = (seed * 16807) % 2147483647);
    for (let round = 0; round < 300; round++) {
      const r = 2 + (round % 5);
      const whole = identity(r).map((row) => row.map((x) => BigInt(x + 2 * ((chance() % 9) - 4))));
      expect(rank({ whole, places: 0 })).toBe(r);
    }
    expect(leastShare(1, 0, 0)).toBe(1);
  });
});
