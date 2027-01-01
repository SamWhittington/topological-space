/**
 * Three sums f + g = h of polynomials without a common root, for which all roots are known. A root is a point of the
 * plane of complex numbers, and it may count several times.
 */
export type Poly = readonly number[];
/** Of f, g or h: 0, 1 or 2. */
export interface Root {
  at: readonly [number, number];
  times: number;
  of: 0 | 1 | 2;
}
export interface Sum {
  parts: readonly [Poly, Poly, Poly];
  roots: Root[];
}

/** Coefficients from the constant upwards. */
const trim = (p: number[]) => {
  while (p.length && !p.at(-1)) p.pop();
  return p;
};
const at = (p: Poly, i: number) => p[i] ?? 0;
export const plus = (p: Poly, q: Poly, times = 1): number[] =>
  trim(Array.from({ length: Math.max(p.length, q.length) }, (_, i) => at(p, i) + times * at(q, i)));
export function product(p: Poly, q: Poly): number[] {
  const out = Array<number>(Math.max(0, p.length + q.length - 1)).fill(0);
  p.forEach((a, i) => q.forEach((b, j) => (out[i + j] += a * b)));
  return trim(out);
}
export const derivative = (p: Poly): number[] => trim(p.slice(1).map((a, i) => a * (i + 1)));
export const degree = (p: Poly) => p.length - 1;
/** f' g - f g'. With g or f replaced by h = f + g it is the same. */
export const wronskian = (f: Poly, g: Poly) =>
  plus(product(derivative(f), g), product(f, derivative(g)), -1);

const power = (p: Poly, n: number): number[] => (n ? product(power(p, n - 1), p) : [1]);
const turn = (angle: number): [number, number] => [Math.cos(angle), Math.sin(angle)];
/** The n numbers whose n-th power is 1, or -1 with a half turn more. */
const circle = (n: number, half: number, of: Root['of'], times: number): Root[] =>
  Array.from({ length: n }, (_, k) => ({ at: turn((2 * Math.PI * (k + half)) / n), times, of }));

const tn = (n: number): number[] => [...Array<number>(n).fill(0), 1];
export const KINDS = ['one', 'squares', 'two'] as const;
export type Kind = (typeof KINDS)[number];
export const POWERS = [1, 5] as const;

export function sum(kind: Kind, n: number): Sum {
  const zero = (times: number, of: Root['of']): Root => ({ at: [0, 0], times, of });
  if (kind === 'one')
    return {
      parts: [tn(n), plus([1], tn(n), -1), [1]],
      roots: [zero(n, 0), ...circle(n, 0, 1, 1)],
    };
  if (kind === 'squares')
    return {
      parts: [power(plus(tn(n), [1], -1), 2), tn(n).map((a) => 4 * a), power(plus(tn(n), [1]), 2)],
      roots: [...circle(n, 0, 0, 2), zero(n, 1), ...circle(n, 0.5, 2, 2)],
    };
  // t and t - 1 are equally large at the roots of the sum, so these stand on the line half way between 0 and 1.
  return {
    parts: [tn(n), power([-1, 1], n), plus(tn(n), power([-1, 1], n))],
    roots: [
      zero(n, 0),
      { at: [1, 0], times: n, of: 1 },
      ...Array.from({ length: n }, (_, k): Root => {
        const angle = (Math.PI * (2 * k + 1)) / n;
        return { at: [0.5, -0.5 / Math.tan(angle / 2)], times: 1, of: 2 };
      }),
    ],
  };
}

export const largest = ({ parts }: Sum) => Math.max(...parts.map(degree));
/** Beads above the first of each tower: how much the three degrees together exceed the number of towers. */
export const extra = ({ roots }: Sum) => roots.reduce((all, { times }) => all + times - 1, 0);
