/**
 * Two tables with three indices of d values. In the one all three agree. In the other two agree on a value above
 * the first, while the third shows the first.
 */
import { entropy } from '../../maths/entropy';

/** Which value each of the three shows, from 0. */
export type Cell = readonly [number, number, number];

export const agree = (d: number): Cell[] => Array.from({ length: d }, (_, j) => [j, j, j]);
/** Three wires one after the other: who stands aside, as 0, 1 or 2, and the cells of the other two. */
export const pairs = (d: number): { aside: number; cell: Cell }[] =>
  [0, 1, 2].flatMap((aside) =>
    Array.from({ length: d - 1 }, (_, j) => ({
      aside,
      cell: [0, 1, 2].map((x) => (x === aside ? 0 : j + 1)) as unknown as Cell,
    })),
  );

/** The table as a matrix: one person's value gives the row, the pair of the others' values the column. Empty columns are left out. */
export function unfolded(cells: readonly Cell[], who: number) {
  const key = (cell: Cell) => cell.filter((_, x) => x !== who).join();
  const columns = new Map<string, number>();
  const sorted = [...cells].sort((a, b) => a[who] - b[who]);
  for (const cell of sorted) if (!columns.has(key(cell))) columns.set(key(cell), columns.size);
  return {
    columns: columns.size,
    place: (cell: Cell) => ({ row: cell[who], column: columns.get(key(cell))! }),
  };
}

/** The rank of the matrix, by elimination modulo a large prime. */
export function rank(cells: readonly Cell[], who: number, d: number): number {
  const P = 1000003;
  const { columns, place } = unfolded(cells, who);
  const m = Array.from({ length: d }, () => Array<number>(columns).fill(0));
  for (const cell of cells) {
    const { row, column } = place(cell);
    m[row][column] = 1;
  }
  const power = (x: number, n: number): number =>
    n ? (power((x * x) % P, n >> 1) * (n & 1 ? x : 1)) % P : 1;
  let found = 0;
  for (let c = 0; c < columns && found < d; c++) {
    const at = m.findIndex((row, i) => i >= found && row[c]);
    if (at < 0) continue;
    [m[found], m[at]] = [m[at], m[found]];
    const by = power(m[found][c], P - 2);
    for (let i = found + 1; i < d; i++) {
      const f = (m[i][c] * by) % P;
      if (f) for (let k = c; k < columns; k++) m[i][k] = (m[i][k] + (P - f) * m[found][k]) % P;
    }
    found++;
  }
  return found;
}

/** On the triangle with sides 1, in bits: what the first table costs, and what the second costs at most. */
export const priceOfAgree = (d: number) => 1.5 * Math.log2(d);
export const mostOfPairs = (d: number) => Math.log2(d - 1) + 1.5 * Math.log2(3);

/**
 * With two values the second table has three beads. At each place of a long word of them one person stands aside, and
 * all that a person sees is where. If the three stand aside with these shares, so many bits can be named by everyone.
 */
export const nameable = (shares: readonly number[]) => Math.min(...shares.map(entropy));

export const MOST = 64;
