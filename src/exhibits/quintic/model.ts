/**
 * A surface that is a slice of a Calabi-Yau space of six dimensions: the points of the quintic
 *
 *     z1^n + z2^n = 1    (n = 5)
 *
 * in two complex dimensions, by Andrew Hanson's parameters. It falls into n^2 patches, one for each pair
 * of n-th roots of unity.
 */
export type Pair = [re: number, im: number];

/** A power of a complex number, on the main branch. */
function power([re, im]: Pair, exponent: number): Pair {
  const [size, angle] = [Math.hypot(re, im) ** exponent, Math.atan2(im, re) * exponent];
  return [size * Math.cos(angle), size * Math.sin(angle)];
}

/** The point of patch (j, k) at a from 0 to pi / 2 and b from -1 to 1. */
export function patch(n: number, j: number, k: number, a: number, b: number): [Pair, Pair] {
  // cos and sin of a + i b
  const c: Pair = [Math.cos(a) * Math.cosh(b), -Math.sin(a) * Math.sinh(b)];
  const s: Pair = [Math.sin(a) * Math.cosh(b), Math.cos(a) * Math.sinh(b)];
  const turned = (z: Pair, i: number): Pair => {
    const [re, im] = power(z, 2 / n);
    const [co, si] = [Math.cos((2 * Math.PI * i) / n), Math.sin((2 * Math.PI * i) / n)];
    return [re * co - im * si, re * si + im * co];
  };
  return [turned(c, j), turned(s, k)];
}

/** Three of the four dimensions, after a turn of the last two into one another. */
export const shadow = ([[a, b], [c, d]]: [Pair, Pair], turn: number): [number, number, number] => [
  a,
  b * Math.cos(turn) + d * Math.sin(turn),
  c,
];

/** The genus of the surface when it is closed up at infinity, where it has n points. */
export const genus = (n: number) => ((n - 1) * (n - 2)) / 2;
