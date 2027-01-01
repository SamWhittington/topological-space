import { describe, expect, it } from 'vitest';
import {
  degree,
  derivative,
  extra,
  KINDS,
  largest,
  plus,
  type Poly,
  POWERS,
  product,
  sum,
  wronskian,
} from '../../src/exhibits/roots/model';

/** Polynomials with whole coefficients of any size, for exact greatest common divisors. */
type Big = bigint[];
const big = (p: Poly): Big => p.map(BigInt);
const trim = (p: Big) => {
  while (p.length && !p.at(-1)) p.pop();
  return p;
};
const gcd = (a: bigint, b: bigint): bigint => (b ? gcd(b, a % b) : a < 0n ? -a : a);
const reduce = (p: Big) => {
  const d = p.reduce(gcd, 0n) || 1n;
  return p.map((x) => x / d);
};
function common(p: Big, q: Big): Big {
  if (!q.length) return p;
  let r = [...p];
  while (r.length >= q.length) {
    const [lead, shift] = [r.at(-1)!, r.length - q.length];
    r = trim(r.map((x, i) => x * q.at(-1)! - (i >= shift ? lead * q[i - shift] : 0n)));
  }
  return common(q, reduce(r));
}
/** How many different roots a polynomial has. */
const different = (p: Poly) =>
  degree(p) - (degree(p) > 0 ? common(big(p), big(derivative(p))).length - 1 : 0);

type Complex = readonly [number, number];
/** The value of a polynomial and of its derivatives at a point. */
const value = (p: Poly, [x, y]: Complex): Complex =>
  [...p].reverse().reduce<Complex>(([a, b], c) => [a * x - b * y + c, a * y + b * x], [0, 0]);
/** How often a polynomial vanishes at a point, as far as rounding lets us see. */
const order = (p: Poly, at: Complex): number => {
  const far = Math.max(1, Math.hypot(...at));
  const size = p.reduce((sum, c, i) => sum + Math.abs(c) * far ** i, 0);
  return p.length && Math.hypot(...value(p, at)) < 1e-10 * size ? 1 + order(derivative(p), at) : 0;
};
const all = KINDS.flatMap((kind) =>
  Array.from({ length: POWERS[1] }, (_, i) => [kind, i + 1] as const),
);
let seed = 3;
const chance = (n: number) => (seed = (seed * 16807) % 2147483647) % n;

describe('sums of polynomials', () => {
  it('have the roots that are drawn, each as often as it is drawn', () => {
    for (const [kind, n] of all) {
      const { parts, roots } = sum(kind, n);
      expect(plus(parts[0], parts[1])).toEqual([...parts[2]]);
      parts.forEach((p, of) => {
        const own = roots.filter((r) => r.of === of);
        expect(own.reduce((s, r) => s + r.times, 0)).toBe(degree(p));
        expect(own).toHaveLength(different(p));
        for (const { at, times } of own) expect(order(p, at)).toBe(times);
      });
    }
  });

  it('give W just the beads above the first of each tower', () => {
    for (const [kind, n] of all) {
      const s = sum(kind, n);
      const [f, g, h] = s.parts;
      const W = wronskian(f, g);
      expect(wronskian(f, h)).toEqual(W);
      expect(wronskian(h, g)).toEqual(W);
      expect(degree(W)).toBe(extra(s));
      for (const { at, times } of s.roots) expect(order(W, at)).toBe(times - 1);
      expect(degree(W)).toBeLessThan(degree(f) + degree(g));
      expect(largest(s)).toBeLessThan(s.roots.length);
    }
  });

  it('have a degree less than the number of their different roots, for thousands of sums', () => {
    let tried = 0;
    const factor = (): Poly => [chance(7) - 3, 1];
    const some = () => {
      let p: number[] = [chance(2) ? 1 : -1 - chance(3)];
      // Few different factors, often repeated.
      const own = [factor(), factor()];
      for (let i = chance(7); i > 0; i--) p = product(p, own[chance(2)]);
      return p;
    };
    while (tried < 3000) {
      const [f, g] = [some(), some()];
      const h = plus(f, g);
      if (!h.length || Math.max(degree(f), degree(g)) < 1) continue;
      if (common(big(f), big(g)).length > 1) continue;
      tried++;
      const towers = different(f) + different(g) + different(h);
      expect(Math.max(...[f, g, h].map(degree))).toBeLessThan(towers);
    }
  });
});
