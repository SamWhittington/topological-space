/**
 * Whole numbers a1, a2, ... on the diagonal of a matrix, whose two indices are one apart. At each place, a prime or
 * the ordinary size at infinity, it has a price of its own, which counts how large the numbers are there. Rules fix
 * these prices: lambda log |c| for a number c, and the sum rule for alternatives. All logarithms are natural.
 */
export type Numbers = readonly number[];

/** How often p divides a. */
export const order = (a: number, p: number): number => (a % p ? 0 : 1 + order(a / p, p));

/** The primes that divide one of the numbers. */
export function primes(numbers: Numbers): number[] {
  const found = new Set<number>();
  for (let rest of numbers)
    for (let p = 2; rest > 1; p = p * p > rest ? rest : p + 1)
      while (rest % p === 0) {
        found.add(p);
        rest /= p;
      }
  return [...found].sort((a, b) => a - b);
}

/** The size of a at a prime, or at infinity. */
export const size = (a: number, place: number) =>
  place === Infinity ? Math.abs(a) : place ** -order(a, place);

/** w log of the sum of e^(x / w): how values of alternatives combine. */
const soft = (w: number, values: number[]) =>
  w * Math.log(values.reduce((sum, x) => sum + Math.exp(x / w), 0));

/** The price that no place has a say in: the logarithm of the rank. */
export const common = (numbers: Numbers) => Math.log(numbers.length);

/** The price at a place. At infinity alternatives combine at the scale 1 + lambda / 2, at a prime at the scale 1. */
export const local = (numbers: Numbers, place: number, lambda: number) =>
  soft(
    place === Infinity ? 1 + lambda / 2 : 1,
    numbers.map((a) => lambda * Math.log(size(a, place))),
  );

/** What the price at a place can be at most: the common one and lambda times the logarithm of the table's size there. */
export function ceiling(numbers: Numbers, place: number, lambda: number): number {
  const sizes = numbers.map((a) => size(a, place));
  const norm = place === Infinity ? Math.hypot(...sizes) : Math.max(...sizes);
  return common(numbers) + lambda * Math.log(norm);
}

/** The ordinary size of a table and its sizes at all primes, as logarithms added up. */
export const height = (numbers: Numbers) =>
  [Infinity, ...primes(numbers)].reduce(
    (sum, place) => sum + ceiling(numbers, place, 1) - common(numbers),
    0,
  );

/** How far the local prices lie above the common one, added up over all places. It is never negative. */
export const balance = (numbers: Numbers, lambda: number) =>
  [Infinity, ...primes(numbers)].reduce(
    (sum, place) => sum + local(numbers, place, lambda) - common(numbers),
    0,
  );

/** The number of rows that are left modulo p. */
export const rankAt = (numbers: Numbers, p: number) => numbers.filter((a) => a % p).length;

export const LARGEST = 1000;
export function read(text: string): number[] | null {
  const numbers = text.split('.').map(Number);
  const right = numbers.every((a) => Number.isInteger(a) && a > 0 && a <= LARGEST);
  return right && numbers.length <= 3 ? numbers : null;
}
