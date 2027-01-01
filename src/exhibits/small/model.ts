/**
 * Two ways to be small. A reader who rounds to whole numbers does not see 1/64. A reader who keeps the last q binary
 * digits does not see 2^q. A table whose entries are powers of two can hide from both that its rows are all alike.
 */

/** A fraction in lowest terms is not needed: whole numbers over one power of two. */
export interface Table {
  /** The entries times 2^places. */
  whole: bigint[][];
  /** How many binary places stand behind the point. */
  places: number;
}

/** Entries 2^(q (j - i)) for r rows and columns: every row is the one above, divided by 2^q. */
export function impostor(r: number, q: number): Table {
  const places = q * (r - 1);
  return {
    whole: Array.from({ length: r }, (_, i) =>
      Array.from({ length: r }, (_, j) => 2n ** BigInt(places + q * (j - i))),
    ),
    places,
  };
}

/** What a reader sees who rounds to the nearest whole number, or keeps q binary digits before the point, or both. */
export function readAs(
  { whole, places }: Table,
  q: number,
  rounds: boolean,
  wraps: boolean,
): Table {
  const one = 2n ** BigInt(places);
  const turn = one * 2n ** BigInt(q);
  return {
    places,
    whole: whole.map((row) =>
      row.map((x) => {
        // Halves go up; for q >= 2 there are none.
        const near = rounds ? ((2n * x + one) / (2n * one)) * one : x;
        return wraps ? ((near % turn) + turn) % turn : near;
      }),
    ),
  };
}

/** The rank, exactly: elimination without fractions. */
export function rank({ whole }: Table): number {
  const m = whole.map((row) => [...row]);
  let found = 0;
  for (let c = 0; c < m.length && found < m.length; c++) {
    const at = m.findIndex((row, i) => i >= found && row[c] !== 0n);
    if (at < 0) continue;
    [m[found], m[at]] = [m[at], m[found]];
    for (let i = found + 1; i < m.length; i++) {
      const [a, b] = [m[found][c], m[i][c]];
      m[i] = m[i].map((x, k) => x * a - m[found][k] * b);
    }
    found++;
  }
  return found;
}

/** The size of what rounding takes away, against the size of the table that is read, both as the root of the sum of squares. */
export function roundingError(r: number, q: number): number {
  let sum = 0;
  for (let i = 0; i < r; i++) for (let j = 0; j < i; j++) sum += 4 ** (q * (j - i));
  return Math.sqrt(sum / r);
}

/**
 * The least share of the rank that is left, if a table with b binary places reads as the identity after changes by
 * multiples of 2^q and by a relative error e < 1 in size. After Feng, section 4.3; OpenAI's theorem 2.1 has
 * e / sqrt(1 - e^2) in the logarithm, which is a little weaker.
 */
export const leastShare = (q: number, b: number, e: number) =>
  Math.max(0, ((1 - e * e) * (q - Math.log2(1 + e))) / (q + b));

/**
 * A table of rank one with r rows and b binary places is to read as the identity, and rounding may lose no more than in
 * our table. When the whole turns are taken out, the determinant is a multiple of 2^low, and at most 2^high.
 */
export const plates = (r: number, q: number, b: number) => ({
  low: q * (r - 1) - b,
  high: r * Math.log2(1 + roundingError(r, q)),
});
/** With fewer places there is no room between the two. */
export const fewest = (r: number, q: number) => {
  let b = 0;
  for (; ; b++) {
    const { low, high } = plates(r, q, b);
    if (low <= high) return b;
  }
};

/** An entry 2^n as it is written. */
export const power = (n: number) => (n < 0 ? `1/${2 ** -n}` : `${2 ** n}`);

export const ROWS = [2, 6] as const;
export const DIGITS = [2, 6] as const;
