/**
 * How a fair price counts. Every table counts as some number of values. For a shared word this is the number of its
 * values. Two tables at once count as the product, one or the other as the sum. The price is the logarithm of this
 * number, times half the way round the people.
 */
import { entropy } from '../../maths/entropy';

/** Half the way round the triangle with sides 1. */
export const ROUND = 1.5;
export const price = (values: number) => ROUND * Math.log2(values);

/** What one or the other costs, if each alone costs x and y. */
export const either = (x: number, y: number) =>
  ROUND * Math.log2(2 ** (x / ROUND) + 2 ** (y / ROUND));

/** The logarithm of the number of ways to choose k places out of n. */
function ways(n: number, k: number): number {
  let sum = 0;
  for (let i = 1; i <= k; i++) sum += Math.log2((n - k + i) / i);
  return sum;
}

/** Words of n letters, of which k come from a set of a letters and the others from one of b: bits for each letter. */
export const slice = (n: number, k: number, a: number, b: number) =>
  (ways(n, k) + k * Math.log2(a) + (n - k) * Math.log2(b)) / n;

/** The same for very long words, by the share p of the first set: bits that say where, and bits that say what. */
export const where = (p: number) => entropy(p);
export const what = (p: number, a: number, b: number) => p * Math.log2(a) + (1 - p) * Math.log2(b);
export const arch = (p: number, a: number, b: number) => where(p) + what(p, a, b);

export const SIZES = [1, 6] as const;
export const LENGTHS = [4, 60] as const;
