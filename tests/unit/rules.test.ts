import { describe, expect, it } from 'vitest';
import {
  arch,
  either,
  LENGTHS,
  price,
  ROUND,
  slice,
  what,
  where,
} from '../../src/exhibits/rules/model';

type Cell = readonly [string, string, string];
/** A shared word as a table: everyone shows the same value. */
const word = (name: string, d: number): Cell[] =>
  Array.from({ length: d }, (_, i) => [`${name}${i}`, `${name}${i}`, `${name}${i}`]);
const both = (T: Cell[], U: Cell[]) =>
  T.flatMap((t) => U.map((u) => t.map((x, k) => `${x}&${u[k]}`) as unknown as Cell));
/** In separate blocks, so that everyone knows which. */
const one = (...tables: Cell[][]) =>
  tables.flatMap((T, block) => T.map((t) => t.map((x) => `${block}:${x}`) as unknown as Cell));
/** Whether everyone can tell the word from what they see, and of how many values it is then. */
const values = (T: Cell[]) => {
  for (const who of [0, 1, 2]) expect(new Set(T.map((t) => t[who])).size).toBe(T.length);
  return T.length;
};

const P = 1000003;
const power = (x: number, n: number): number =>
  n ? (power((x * x) % P, n >> 1) * (n & 1 ? x : 1)) % P : 1;
/** By elimination modulo a large prime. */
function rank(rows: number[][]): number {
  const m = rows.map((row) => row.map((x) => ((x % P) + P) % P));
  let found = 0;
  for (let c = 0; c < m[0].length && found < m.length; c++) {
    const at = m.findIndex((row, i) => i >= found && row[c]);
    if (at < 0) continue;
    [m[found], m[at]] = [m[at], m[found]];
    const by = power(m[found][c], P - 2);
    for (let i = found + 1; i < m.length; i++) {
      const f = (m[i][c] * by) % P;
      if (f) m[i] = m[i].map((x, k) => (x + (P - f) * m[found][k]) % P);
    }
    found++;
  }
  return found;
}
let seed = 9;
const chance = (n: number) => (seed = (seed * 16807) % 2147483647) % n;
/** A matrix at random, often of less than full rank. */
const some = (r: number, c: number) => {
  const k = 1 + chance(3);
  const [A, B] = [
    Array.from({ length: r }, () => Array.from({ length: k }, () => chance(7) - 3)),
    Array.from({ length: k }, () => Array.from({ length: c }, () => chance(7) - 3)),
  ];
  return A.map((row) => B[0].map((_, j) => row.reduce((sum, x, i) => sum + x * B[i][j], 0)));
};

describe('the rules of a fair price', () => {
  it('multiply the values of two shared words at once, and add those of one or the other', () => {
    for (let a = 1; a <= 6; a++)
      for (let b = 1; b <= 6; b++) {
        expect(values(both(word('a', a), word('b', b)))).toBe(a * b);
        expect(values(one(word('a', a), word('b', b)))).toBe(a + b);
        expect(price(a) + price(b)).toBeCloseTo(price(a * b), 12);
        expect(either(price(a), price(b))).toBeCloseTo(price(a + b), 12);
      }
    // Both rules give the same number for 2 and 2 only, if each has more than one value.
    const same = [];
    for (let a = 2; a <= 6; a++)
      for (let b = 2; b <= 6; b++) if (a * b === a + b) same.push([a, b]);
    expect(same).toEqual([[2, 2]]);
  });

  it('are obeyed by the rank of a matrix', () => {
    for (let round = 0; round < 200; round++) {
      const [A, B] = [some(2 + chance(3), 2 + chance(3)), some(2 + chance(3), 2 + chance(3))];
      const [a, b] = [rank(A), rank(B)];
      const apart = [
        ...A.map((row) => [...row, ...B[0].map(() => 0)]),
        ...B.map((row) => [...A[0].map(() => 0), ...row]),
      ];
      expect(rank(apart)).toBe(a + b);
      expect(rank(A.flatMap((r) => B.map((s) => r.flatMap((x) => s.map((y) => x * y)))))).toBe(
        a * b,
      );
      // Work on one side alone.
      const L = some(3, A.length);
      const worked = L.map((row) =>
        A[0].map((_, j) => row.reduce((t, x, i) => t + x * A[i][j], 0)),
      );
      expect(rank(worked)).toBeLessThanOrEqual(a);
    }
  });

  it('need the third as well: averages of ranks obey the others, and count too much for a choice', () => {
    // A pair of matrices stands for the ranks of one table across two cuts.
    const mean = (A: number[][], B: number[][]) => Math.sqrt(rank(A) * rank(B));
    const apart = (A: number[][], B: number[][]) => [
      ...A.map((row) => [...row, ...B[0].map(() => 0)]),
      ...B.map((row) => [...A[0].map(() => 0), ...row]),
    ];
    for (let round = 0; round < 200; round++) {
      const [A, B, C, D] = [0, 1, 2, 3].map(() => some(3, 3));
      expect(mean(apart(A, C), apart(B, D))).toBeGreaterThan(mean(A, B) + mean(C, D) - 1e-9);
    }
    const [one, two] = [
      [[1]],
      [
        [1, 0],
        [0, 1],
      ],
    ];
    // A wire along one side of a square and one along the next.
    expect(mean(apart(two, one), apart(one, two))).toBe(3);
    expect(mean(two, one) + mean(one, two)).toBeCloseTo(2 * Math.SQRT2, 12);
  });

  it('charge for a choice among tables alike what a shared word costs that says which', () => {
    // Three tables alike in separate blocks are, but for names, the table with a shared word of three values.
    const T: Cell[] = [
      ['x', 'y', 'z'],
      ['x', 'u', 'v'],
      ['w', 'y', 'v'],
    ];
    const blocks = one(T, T, T).map((t) => t.map((x) => x.replace(':', '&')).join());
    const marked = both(word('', 3), T).map((t) => t.join());
    expect(blocks.sort()).toEqual(marked.sort());
    for (const x of [0, 1, 4.2]) {
      expect(either(x, x)).toBeCloseTo(x + ROUND, 12);
      expect(either(either(x, x), x)).toBeCloseTo(x + ROUND * Math.log2(3), 12);
    }
  });

  it('follow from long words: all bars are all words, and the highest holds nearly all bits', () => {
    const choose = (n: number, k: number): bigint => {
      let x = 1n;
      for (let i = 1; i <= k; i++) x = (x * BigInt(n - k + i)) / BigInt(i);
      return x;
    };
    for (const [a, b] of [
      [2, 3],
      [1, 5],
      [6, 6],
    ])
      for (const n of [LENGTHS[0], 24, LENGTHS[1]]) {
        let all = 0n;
        let top = 0;
        for (let k = 0; k <= n; k++) {
          const words = choose(n, k) * BigInt(a) ** BigInt(k) * BigInt(b) ** BigInt(n - k);
          all += words;
          expect(slice(n, k, a, b)).toBeCloseTo(Math.log2(Number(words)) / n, 9);
          expect(slice(n, k, a, b)).toBeLessThan(arch(k / n, a, b) + 1e-9);
          top = Math.max(top, slice(n, k, a, b));
        }
        expect(all).toBe(BigInt(a + b) ** BigInt(n));
        expect(top).toBeGreaterThan(Math.log2(a + b) - Math.log2(n + 1) / n);
        // The top of the arch, and where it is.
        const best = a / (a + b);
        expect(arch(best, a, b)).toBeCloseTo(Math.log2(a + b), 12);
        for (let i = 0; i <= 1000; i++)
          expect(arch(i / 1000, a, b)).toBeLessThan(Math.log2(a + b) + 1e-12);
        expect(where(best) + what(best, a, b)).toBe(arch(best, a, b));
      }
  });
});
