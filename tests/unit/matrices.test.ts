import { describe, expect, it } from 'vitest';
import {
  arms,
  exponent,
  least,
  round,
  sent,
  SEVEN,
  sides,
  total,
  wanted,
  written,
} from '../../src/exhibits/matrices/model';

const FOUR = [0, 1, 2, 3];
const right = (chosen: typeof SEVEN) =>
  FOUR.every((a) =>
    FOUR.every((b) => FOUR.every((c) => total(chosen, a, b, c) === +wanted(a, b, c))),
  );
let seed = 5;
const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

type M = number[][];
const plus = (A: M, B: M, s = 1): M => A.map((row, i) => row.map((x, j) => x + s * B[i][j]));
const plain = (A: M, B: M): M =>
  A.map((row) => B[0].map((_, j) => row.reduce((sum, x, k) => sum + x * B[k][j], 0)));

describe('multiplying matrices', () => {
  it('leave just the eight products that are wanted, and none of the seven can be missed', () => {
    let places = 0;
    for (const a of FOUR) for (const b of FOUR) for (const c of FOUR) places += +wanted(a, b, c);
    expect(places).toBe(8);
    expect(right(SEVEN)).toBe(true);
    for (let on = 0; on < 127; on++)
      expect(right(SEVEN.filter((_, i) => (on >> i) & 1))).toBe(false);
    // The numbers of Feng, section 6.1, for the entries 1 to 8.
    const at = (four: readonly number[], x: number[]) => four.reduce((s, f, i) => s + f * x[i], 0);
    expect(SEVEN.map((p) => at(p.a, [1, 2, 3, 4]) * at(p.b, [5, 6, 7, 8]))).toEqual([
      65, 35, -2, 8, 24, 22, -30,
    ]);
    expect(written('a', SEVEN[5].a)).toBe('(−a₁₁ + a₂₁)');
    expect(sent(SEVEN[1])).toBe('c₂₁, −c₂₂');
  });

  it('multiply large matrices block by block with seven to the power k multiplications', () => {
    let count = 0;
    const fast = (A: M, B: M): M => {
      const n = A.length;
      if (n === 1) {
        count++;
        return [[A[0][0] * B[0][0]]];
      }
      const h = n / 2;
      const block = (X: M, i: number) =>
        X.slice((i >> 1) * h, ((i >> 1) + 1) * h).map((row) =>
          row.slice((i % 2) * h, ((i % 2) + 1) * h),
        );
      const none = Array.from({ length: h }, () => Array<number>(h).fill(0));
      const mix = (X: M, four: readonly number[]) =>
        four.reduce((sum, f, i) => (f ? plus(sum, block(X, i), f) : sum), none);
      const parts = [none, none, none, none];
      for (const p of SEVEN) {
        const made = fast(mix(A, p.a), mix(B, p.b));
        p.c.forEach((f, i) => f && (parts[i] = plus(parts[i], made, f)));
      }
      return [
        ...parts[0].map((row, i) => [...row, ...parts[1][i]]),
        ...parts[2].map((row, i) => [...row, ...parts[3][i]]),
      ];
    };
    for (const k of [1, 2, 3, 4]) {
      const some = () =>
        Array.from({ length: 2 ** k }, () =>
          Array.from({ length: 2 ** k }, () => Math.floor(19 * chance()) - 9),
        );
      const [A, B] = [some(), some()];
      count = 0;
      expect(fast(A, B)).toEqual(plain(A, B));
      expect(count).toBe(7 ** k);
    }
    expect([8 ** 10, 7 ** 10]).toEqual([1073741824, 282475249]);
    expect(exponent(7)).toBeCloseTo(2.807, 3);
  });

  it('give the power 2 for every triangle of the plane', () => {
    for (let i = 0; i < 500; i++) {
      const [x, y] = [3 * chance() - 1.5, 0.05 + 2 * chance()];
      // The mean width, as the average shadow, without the formula for the way round.
      let shadow = 0;
      const people = [
        [-1, 0],
        [1, 0],
        [x, y],
      ];
      for (let k = 0; k < 720; k++) {
        const at = people.map(
          ([p, q]) => p * Math.cos((k * Math.PI) / 720) + q * Math.sin((k * Math.PI) / 720),
        );
        shadow += Math.max(...at) - Math.min(...at);
      }
      expect(round(x, y) / (((shadow / 720) * Math.PI) / 2)).toBeCloseTo(2, 4);
    }
  });

  it('never exceed 9/4 on a tripod, and reach it for equal arms only', () => {
    for (let i = 0; i < 20000; i++) {
      const [x, y] = [3 * chance() - 1.5, 2 * chance()];
      const [a, b, c] = arms(x, y);
      const { aliceBob, carolAlice, carolBob } = sides(x, y);
      // The tripod has the three distances.
      expect(a + b).toBeCloseTo(aliceBob, 9);
      expect(a + c).toBeCloseTo(carolAlice, 9);
      expect(b + c).toBeCloseTo(carolBob, 9);
      const power = round(x, y) / least([a, b, c]);
      expect(power).toBeGreaterThan(2 - 1e-9);
      expect(power).toBeLessThan(9 / 4 + 1e-12);
      const spread = Math.max(a, b, c) - Math.min(a, b, c);
      // The more the arms differ, the further below it stays.
      expect(power).toBeLessThan(9 / 4 - 0.02 * spread ** 2 + 1e-12);
    }
    expect(arms(0, Math.sqrt(3)).map((z) => +z.toFixed(12))).toEqual([1, 1, 1]);
    expect(least([1, 1, 1])).toBeCloseTo(8 / 3, 12);
    // With somebody between the others an arm is nothing, and the tripod is a line.
    expect(least(arms(0.3, 0))).toBeCloseTo(2, 12);
  });
});
