import { describe, expect, it } from 'vitest';
import {
  balance,
  ceiling,
  common,
  local,
  order,
  primes,
  rankAt,
  read,
  size,
} from '../../src/exhibits/places/model';

const LAMBDAS = [0.25, 1, 2.5];
let seed = 3;
const chance = (n: number) => 1 + ((seed = (seed * 16807) % 2147483647) % n);

describe('prices at every prime at once', () => {
  it('balance exactly for a single number: the product of all its sizes is one', () => {
    expect(primes([720])).toEqual([2, 3, 5]);
    expect(primes([997, 1])).toEqual([997]);
    for (let a = 1; a <= 400; a++) {
      const product = [Infinity, ...primes([a])].reduce((x, place) => x * size(a, place), 1);
      expect(product).toBeCloseTo(1, 9);
      for (const lambda of LAMBDAS) expect(balance([a], lambda)).toBeCloseTo(0, 9);
    }
  });

  it('never add up to less than nothing, and lie under their ceilings', () => {
    for (let round = 0; round < 4000; round++) {
      const numbers = Array.from({ length: 1 + (round % 3) }, () => chance(round % 2 ? 40 : 1000));
      const lambda = LAMBDAS[round % 2];
      const sum = balance(numbers, lambda);
      // The least is what the size of the table itself leaves over: lambda / 2 times the logarithm of its rank.
      expect(sum).toBeGreaterThan((lambda / 2) * common(numbers) - 1e-9);
      const places = [Infinity, ...primes(numbers)];
      let gaps = 0;
      for (const place of places) {
        const gap = ceiling(numbers, place, lambda) - local(numbers, place, lambda);
        expect(gap).toBeGreaterThan(-1e-9);
        gaps += gap;
      }
      // So the gaps together are at most lambda times the height.
      const height = places.reduce(
        (h, place) => h + (ceiling(numbers, place, 1) - common(numbers)),
        0,
      );
      expect(gaps).toBeLessThan(lambda * height + 1e-9);
    }
  });

  it('are the least for equal numbers, and only for them', () => {
    for (const lambda of LAMBDAS) {
      const least = (lambda / 2) * Math.log(2);
      for (const a of [1, 6, 50]) expect(balance([a, a], lambda)).toBeCloseTo(least, 9);
      for (let a = 1; a < 60; a++)
        for (let b = a + 1; b <= 60; b++)
          expect(balance([a, b], lambda)).toBeGreaterThan(least + 1e-3);
    }
  });

  it('see how often a prime divides, where the rank sees only whether it does', () => {
    for (const p of [2, 3, 7])
      for (let m = 1; m < 4; m++) {
        const [one, more] = [p ** m, p ** (m + 1)];
        expect(order(one, p)).toBe(m);
        expect(rankAt([1, one], p)).toBe(1);
        expect(rankAt([1, more], p)).toBe(1);
        expect(local([1, more], p, 1)).toBeLessThan(local([1, one], p, 1));
        // The formula of the paper.
        for (const lambda of LAMBDAS)
          expect(local([1, one], p, lambda)).toBeCloseTo(Math.log(1 + p ** (-lambda * m)), 12);
      }
  });

  it('can be read from an address', () => {
    expect(read('1.8')).toEqual([1, 8]);
    expect(read('0.8')).toBeNull();
    expect(read('1.2.3.4')).toBeNull();
  });
});
