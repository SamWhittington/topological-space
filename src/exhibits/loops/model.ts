/**
 * Hyperbolic tori with one puncture, by the length of one loop and the twist with which its two sides are glued.
 * The loops that do not cross themselves are numbered by the fractions p / q: how often they go round one way
 * and the other. They are the axes of products of two maps a and b of the upper half plane.
 */
type Pair = readonly [number, number];
/** x -> (a x + b) / (c x + d), with a d - b c = 1. */
export type Map2 = readonly [number, number, number, number];

export const join = ([a, b, c, d]: Map2, [e, f, g, h]: Map2): Map2 => [
  a * e + b * g,
  a * f + b * h,
  c * e + d * g,
  c * f + d * h,
];
export const back = ([a, b, c, d]: Map2): Map2 => [d, -b, -c, a];
export const trace = ([a, , , d]: Map2) => a + d;
export const lengthOf = (m: Map2) => 2 * Math.acosh(Math.max(1, Math.abs(trace(m)) / 2));

/** The maps a and b: a shifts by the length, and b leads over to the other side of its loop. The puncture is at infinity. */
export function generators(length: number, twist: number): [Map2, Map2] {
  const wide = 1 / Math.tanh(length / 2);
  const x = 2 * Math.cosh(length / 2);
  const y = 2 * Math.cosh(twist / 2) * wide;
  const z = 2 * Math.cosh((twist + length) / 2) * wide;
  return [
    [x - y / z, x / (z * z), x, y / z],
    [y - x / z, -y / (z * z), -y, x / z],
  ];
}

export interface Loop {
  p: number;
  q: number;
  /** The letters of its word, 0 for a and 1 for b, or 2 and 3 for what undoes them. */
  word: number[];
}

/** All loops that go round at most `most` times in all, found by adding neighbours, as in Farey's fractions. */
export function loops(most: number): Loop[] {
  const found: Loop[] = [
    { p: 1, q: 0, word: [0] },
    { p: 0, q: 1, word: [1] },
  ];
  const between = (l: Loop, r: Loop) => {
    const [p, q] = [l.p + r.p, l.q + r.q];
    if (Math.abs(p) + Math.abs(q) > most) return;
    const middle = { p, q, word: [...l.word, ...r.word] };
    found.push(middle);
    between(l, middle);
    between(middle, r);
  };
  between(found[0], found[1]);
  between(found[1], { p: -1, q: 0, word: [2] });
  return found;
}

/** The letters as maps, with what undoes them. */
export const letters = ([a, b]: readonly [Map2, Map2]): Map2[] => [a, b, back(a), back(b)];

/** The ends of the line along which a map shifts: where it comes from, and where it goes. */
export function ends([a, b, c, d]: Map2): Pair {
  const root = Math.sqrt(Math.max(0, (a + d) ** 2 - 4));
  // The end it goes to belongs to the larger factor.
  const sign = a + d > 0 ? 1 : -1;
  const at = (s: number) => (Math.abs(c) < 1e-12 ? b / (d - a) : (a - d + s * root) / (2 * c));
  return [at(-sign), at(sign)];
}

/** The sum over all loops of 1 / (1 + e^length), as far as they are given. McShane: over all it is a half. */
export function sum(all: readonly Loop[], maps: readonly Map2[]): number {
  return all.reduce((total, { word }) => {
    const l = lengthOf(word.map((i) => maps[i]).reduce(join));
    return total + 1 / (1 + Math.exp(l));
  }, 0);
}
