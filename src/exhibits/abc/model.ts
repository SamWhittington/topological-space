/** Triples a + b = c without a common divisor, and the product of the primes that divide them, each taken once. */
export interface Hit {
  a: number;
  c: number;
  radical: number;
}

/** For every number up to n the product of its primes. */
export function radicals(n: number): Uint32Array {
  const rad = new Uint32Array(n + 1).fill(1);
  for (let p = 2; p <= n; p++) if (rad[p] === 1) for (let k = p; k <= n; k += p) rad[k] *= p;
  return rad;
}
export const divisor = (a: number, b: number): number => (b ? divisor(b, a % b) : a);

/** All triples up to n whose radical is less than c, in the order of c. */
export function hits(n: number, rad = radicals(n)): Hit[] {
  // One of a and b has a radical below the root of c / rad(c), so few need to be tried.
  const sorted = Array.from({ length: n }, (_, i) => i + 1).sort((x, y) => rad[x] - rad[y]);
  const found: Hit[] = [];
  for (let c = 3; c <= n; c++) {
    const room = c / rad[c];
    if (room <= 2) continue;
    for (const x of sorted) {
      if (rad[x] * rad[x] >= room) break;
      const y = c - x;
      if (y <= 0) continue;
      const radical = rad[x] * rad[y] * rad[c];
      if (radical < c && divisor(x, c) === 1 && (rad[x] - rad[y] || x - y) < 0)
        found.push({ a: Math.min(x, y), c, radical });
    }
  }
  return found;
}

/** All triples without a common divisor up to a small n. */
export function triples(n: number, rad = radicals(n)): Hit[] {
  const found: Hit[] = [];
  for (let c = 2; c <= n; c++)
    for (let a = 1; 2 * a <= c; a++)
      if (divisor(a, c) === 1) found.push({ a, c, radical: rad[a] * rad[c - a] * rad[c] });
  return found;
}

/** The exponent q with c = radical^q. */
export const quality = ({ c, radical }: Hit) => Math.log(c) / Math.log(radical);

/** Below 100,000, as in the published tables. */
export const LARGEST = 99999;
/** A number as its primes: 2^3 · 5. */
export function factored(n: number): [prime: number, exponent: number][] {
  const found: [number, number][] = [];
  for (let p = 2; n > 1; p = p * p > n ? n : p + 1) {
    let e = 0;
    for (; n % p === 0; n /= p) e++;
    if (e) found.push([p, e]);
  }
  return found;
}
