/**
 * Three wires round a triangle: i from Alice to Bob, j from Bob to Carol, k from Carol to Alice, each with n values.
 * Everyone sees two of the three and keeps a list of the pairs they let pass: a stencil. What passes all three
 * stencils are words. They are shared if everyone can tell from the own pair which word it is.
 */
export type Word = readonly [i: number, j: number, k: number];
/** Who sees which two of i, j, k. */
export const SEES = [
  [2, 0],
  [0, 1],
  [1, 2],
] as const;
/** For each person n x n places, open or shut: the first number they see counts the rows. */
export type Stencils = readonly boolean[][];

const spot = (n: number, who: number, word: Word) => word[SEES[who][0]] * n + word[SEES[who][1]];

export const filled = (n: number, open: boolean): boolean[][] =>
  SEES.map(() => Array<boolean>(n * n).fill(open));

/** The stencils that let just these words pass, and whatever else slips through with them. */
export function around(n: number, words: readonly Word[]): boolean[][] {
  const stencils = filled(n, false);
  for (const word of words) SEES.forEach((_, who) => (stencils[who][spot(n, who, word)] = true));
  return stencils;
}

export function passed(n: number, stencils: Stencils): Word[] {
  const words: Word[] = [];
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++)
      for (let k = 0; k < n; k++)
        if (SEES.every((_, who) => stencils[who][spot(n, who, [i, j, k])])) words.push([i, j, k]);
  return words;
}

/** The pairs that leave someone in doubt: who, and the words that look alike to them. */
export function doubts(n: number, words: readonly Word[]): { who: number; words: Word[] }[] {
  return SEES.flatMap((_, who) => {
    const seen = new Map<number, Word[]>();
    for (const word of words) {
      const at = spot(n, who, word);
      seen.set(at, [...(seen.get(at) ?? []), word]);
    }
    return [...seen.values()]
      .filter((same) => same.length > 1)
      .map((same) => ({ who, words: same }));
  });
}

/** Bits that the wires carry, by the values in use, and bits that the words carry. */
export function bill(words: readonly Word[]) {
  const wires = [0, 1, 2].map((x) => Math.log2(new Set(words.map((w) => w[x])).size || 1));
  const shared = Math.log2(words.length || 1);
  return { wires, cost: wires[0] + wires[1] + wires[2], shared };
}

/** Steps b without an arithmetic progression, for each n those whose words i, i + b, i + 2b cost least, if every i may start. */
const STEPS: Record<number, number[]> = { 4: [-1, 0], 6: [-2, -1, 1, 2], 8: [-2, -1, 1, 2] };
export function progressions(n: number): boolean[][] {
  const steps = new Set(STEPS[n] ?? [0]);
  const tests = [
    // Alice sees the two ends, and looks at half their difference.
    (k: number, i: number) => steps.has((k - i) / 2),
    (i: number, j: number) => steps.has(j - i),
    (j: number, k: number) => steps.has(k - j),
  ];
  return tests.map((test) =>
    Array.from({ length: n * n }, (_, at) => test(Math.floor(at / n), at % n)),
  );
}

/** The most words that we know for these n, found by a search; for n = 3 no more are possible. Not always the cheapest: fewer values may do better. */
const BEST: Record<number, string> = {
  2: '001 111',
  3: '000 021 102 111 210 222',
  4: '003 010 032 120 131 201 222 311 323',
  6: '014 021 033 104 125 150 222 244 253 303 310 345 402 430 441 512 535 551',
  8: '006 021 057 064 105 114 131 153 216 241 250 265 302 323 337 374 412 430 443 475 520 547 562 576 625 636 644 652 700 717 763 771',
};
export const SIZES = [2, 3, 4, 6, 8];
export const best = (n: number): boolean[][] =>
  around(
    n,
    BEST[n].split(' ').map((word) => [...word].map(Number) as unknown as Word),
  );

/** Stencils as letters for the address, six places to a letter, and back. */
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
export function write(stencils: Stencils): string {
  const all = stencils.flat();
  return Array.from(
    { length: Math.ceil(all.length / 6) },
    (_, i) =>
      LETTERS[
        all.slice(6 * i, 6 * i + 6).reduce((sum, open, bit) => sum + (open ? 1 << bit : 0), 0)
      ],
  ).join('');
}
export function read(n: number, text: string): boolean[][] | null {
  const size = n * n;
  if (text.length !== Math.ceil((3 * size) / 6)) return null;
  const all = [...text].flatMap((letter) =>
    Array.from({ length: 6 }, (_, bit) => !!((LETTERS.indexOf(letter) >> bit) & 1)),
  );
  return SEES.map((_, who) => all.slice(who * size, (who + 1) * size));
}
