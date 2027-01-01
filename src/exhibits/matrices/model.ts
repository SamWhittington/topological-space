/**
 * Two matrices with two rows and columns are multiplied. Entries are numbered from 0 to 3, for 11, 12, 21, 22. A table with three
 * indices says which product of an entry a and an entry b goes into which entry c of the result.
 */
type Four = readonly [number, number, number, number];

/** One multiplication: a sum of entries a times a sum of entries b, sent with signs to entries c. */
export interface Product {
  a: Four;
  b: Four;
  c: Four;
}

/** Strassen's seven, in the order of his paper. */
export const SEVEN: readonly Product[] = [
  { a: [1, 0, 0, 1], b: [1, 0, 0, 1], c: [1, 0, 0, 1] },
  { a: [0, 0, 1, 1], b: [1, 0, 0, 0], c: [0, 0, 1, -1] },
  { a: [1, 0, 0, 0], b: [0, 1, 0, -1], c: [0, 1, 0, 1] },
  { a: [0, 0, 0, 1], b: [-1, 0, 1, 0], c: [1, 0, 1, 0] },
  { a: [1, 1, 0, 0], b: [0, 0, 0, 1], c: [-1, 1, 0, 0] },
  { a: [-1, 0, 1, 0], b: [1, 1, 0, 0], c: [0, 0, 0, 1] },
  { a: [0, 1, 0, -1], b: [0, 0, 1, 1], c: [1, 0, 0, 0] },
];

/** Whether the product of these entries belongs into this entry: a has row i and column j, b has j and k, c has i and k. */
export const wanted = (a: number, b: number, c: number) =>
  a % 2 === b >> 1 && a >> 1 === c >> 1 && b % 2 === c % 2;

/** What the chosen multiplications give together, for the entries a, b, c. */
export const total = (chosen: readonly Product[], a: number, b: number, c: number) =>
  chosen.reduce((sum, p) => sum + p.a[a] * p.b[b] * p.c[c], 0);

const LOW = ['₁₁', '₁₂', '₂₁', '₂₂'];
/** An entry as it is written: a₁₂. */
export const entry = (letter: string, i: number) => `${letter}${LOW[i]}`;
/** A sum of entries as it is written. */
export const written = (letter: string, four: Four) => {
  const terms = four.flatMap((x, i) => (x ? [`${x < 0 ? '−' : '+'} ${entry(letter, i)}`] : []));
  const text = terms.join(' ').replace(/^\+ /, '').replace(/^− /, '−');
  return terms.length > 1 ? `(${text})` : text;
};
/** The entries of the result to which a multiplication is sent, with their signs. */
export const sent = ({ c }: Product) =>
  c.flatMap((x, i) => (x ? [`${x < 0 ? '−' : ''}${entry('c', i)}`] : [])).join(', ');

/** How often n doubles when the size doubles, for r multiplications at size 2. */
export const exponent = (r: number) => Math.log2(r);

/** Three people: Alice and Bob stand 2 apart, and Carol at (x, y) measured from the middle between them. */
export const sides = (x: number, y: number) => {
  const [carolAlice, carolBob] = [Math.hypot(x + 1, y), Math.hypot(x - 1, y)];
  return { aliceBob: 2, carolAlice, carolBob };
};

/** The same three distances on a tripod: how far each is from the middle where the three arms meet. */
export function arms(x: number, y: number): [alice: number, bob: number, carol: number] {
  const { aliceBob: c, carolAlice: b, carolBob: a } = sides(x, y);
  // An arm of length nothing may come out a little below it.
  return [(c + b - a) / 2, (c + a - b) / 2, (a + b - c) / 2].map((z) =>
    Math.max(0, z),
  ) as unknown as [number, number, number];
}
export const round = (x: number, y: number) => {
  const { aliceBob, carolAlice, carolBob } = sides(x, y);
  return aliceBob + carolAlice + carolBob;
};

/** Below this no fair price of a shared bit can fall, if wires cost these distances: the arms less a part of them. */
export function least(three: readonly number[]): number {
  const all = three.reduce((a, b) => a + b);
  return three.some((a) => a < 1e-9) ? all : all - 1 / three.reduce((sum, a) => sum + 1 / a, 0);
}
