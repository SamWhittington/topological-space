import { describe, expect, it } from 'vitest';
import {
  factored,
  FIXED,
  gain,
  hits,
  LARGEST,
  MOST_BITS,
  quality,
  radicals,
  triples,
} from '../../src/exhibits/abc/model';

const rad = radicals(LARGEST);
const all = hits(LARGEST, rad);

describe('a + b = c', () => {
  it('has as many triples of high quality as the published tables say', () => {
    // From the project ABC@home: for c below 10^k the number with quality above 1, 1.05, 1.1, 1.2, 1.3, 1.4.
    const bounds = [1, 1.05, 1.1, 1.2, 1.3, 1.4];
    for (const [n, counts] of [
      [100, [6, 4, 4, 2, 0, 0]],
      [1000, [31, 17, 14, 8, 3, 1]],
      [10000, [120, 74, 50, 22, 8, 3]],
      [100000, [418, 240, 152, 51, 13, 6]],
    ] as const)
      expect(bounds.map((q) => all.filter((t) => t.c < n && quality(t) > q).length)).toEqual(
        counts,
      );
  });

  it('is found without leaving any out', () => {
    const slow = triples(600, rad).filter((t) => t.radical < t.c);
    const key = ({ a, c }: { a: number; c: number }) => `${a},${c}`;
    expect(
      all
        .filter((t) => t.c <= 600)
        .map(key)
        .sort(),
    ).toEqual(slow.map(key).sort());
  });

  it('beats every bound with the exponent one: 3^(2^j) - 1 holds more and more twos', () => {
    let last = 0;
    for (let j = 1; j < 5; j++) {
      const c = 3n ** BigInt(2 ** j);
      let [rest, twos] = [c - 1n, 0];
      for (; rest % 2n === 0n; rest /= 2n) twos++;
      expect(twos).toBe(j + 2);
      // The radical of a b c is at most 2 * rest * 3.
      const ratio = Number(c) / Number(6n * rest);
      expect(ratio).toBeGreaterThan(2 ** (j + 1) / 3);
      expect(ratio).toBeGreaterThan(last);
      last = ratio;
    }
  });

  it('make a place known to all worth more than the guess, unless Carol stands on the line', () => {
    const [alice, bob] = [
      [-1, 0],
      [1, 0],
    ];
    for (let i = 0; i <= 100; i++) {
      const away = i / 100;
      const from = ([x, y]: number[]) => Math.hypot(x, y - away);
      const half = (2 + from(alice) + from(bob)) / 2;
      expect(gain(away)).toBeCloseTo(half - 2, 12);
      if (i) expect(gain(away)).toBeGreaterThan(0);
    }
    expect(gain(0)).toBe(0);
    // Both tasks of the lesson can be done: with Carol at 0.6, and with her at 0.3.
    for (const away of [0.6, 0.3]) expect(gain(away) * MOST_BITS).toBeGreaterThan(FIXED);
    expect(gain(0.6)).toBeLessThan(FIXED);
    expect(gain(0.3) * 20).toBeLessThan(FIXED);
  });

  it('knows the primes of a number', () => {
    expect(factored(6480)).toEqual([
      [2, 4],
      [3, 4],
      [5, 1],
    ]);
    for (const n of [2, 97, 1024, 99999])
      expect(factored(n).reduce((x, [p, e]) => x * p ** e, 1)).toBe(n);
    for (const n of [12, 97, 1024, 99999])
      expect(rad[n]).toBe(factored(n).reduce((x, [p]) => x * p, 1));
  });
});
