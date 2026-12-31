/** A word in a group: nonzero integers, where -n is the inverse of generator n. */
export type Word = readonly number[];

export const inverse = (w: Word): Word => w.map((x) => -x).reverse();
/** Cancels neighbouring inverse letters. */
export function reduce(w: Word): Word {
  const out: number[] = [];
  for (const x of w) {
    if (out.at(-1) === -x) out.pop();
    else out.push(x);
  }
  return out;
}
export const power = (w: Word, n: number): Word =>
  reduce(Array.from({ length: Math.abs(n) }, () => (n < 0 ? inverse(w) : w)).flat());

/** Reduces a word and removes inverse letters at its two ends. */
function reduceCyclically(w: Word): Word {
  let v = reduce(w);
  while (v.length > 1 && v[0] === -v.at(-1)!) v = v.slice(1, -1);
  return v;
}

/** Longest relators along which the enumeration creates new cosets; longer ones only close gaps. */
const FILL = 12;

/**
 * Todd-Coxeter coset enumeration: the index of a subgroup in a finitely presented group, or
 * undefined when more than `limit` cosets are needed. Every new table entry is followed up in all
 * relators at once (the strategy of Felsch), which keeps the table small.
 */
export function cosetCount(
  rank: number,
  relators: readonly Word[],
  subgroup: readonly Word[] = [],
  limit = 200000,
): number | undefined {
  const n = 2 * rank;
  const column = (x: number) => (x > 0 ? 2 * x - 2 : -2 * x - 1);
  const words = [
    ...new Map(
      relators
        .map(reduceCyclically)
        .filter((w) => w.length)
        .map((w) => [w.join(), w]),
    ).values(),
  ]
    .sort((v, w) => v.length - w.length)
    .map((w) => w.map(column));
  const startingWith: number[][][] = Array.from({ length: n }, () => []);
  const rotations = words
    .flatMap((w) => [w, w.map((x) => x ^ 1).reverse()])
    .flatMap((w) => w.map((_, i) => [...w.slice(i), ...w.slice(0, i)]));
  const distinct = new Map(rotations.map((w) => [w.join(), w]));
  for (const w of distinct.values()) startingWith[w[0]!]!.push(w);

  const table = new Int32Array(limit * n).fill(-1);
  const parent = new Int32Array(limit);
  const news: number[] = [];
  const merged: number[] = [];
  let size = 1;
  let live = 1;
  let full = false;
  const next = (c: number, x: number): number => table[c * n + x]!;
  const alive = (c: number): boolean => parent[c] === c;
  const find = (c: number) => {
    while (!alive(c)) c = parent[c]!;
    return c;
  };
  function link(c: number, x: number, d: number) {
    table[c * n + x] = d;
    table[d * n + (x ^ 1)] = c;
    news.push(c, x);
  }
  function merge(c: number, d: number) {
    const p = find(c);
    const q = find(d);
    const low = Math.min(p, q);
    const high = Math.max(p, q);
    if (low === high) return;
    parent[high] = low;
    merged.push(high);
  }
  function identify(c: number, d: number) {
    merge(c, d);
    for (let e = merged.pop(); e !== undefined; e = merged.pop()) {
      live--;
      for (let x = 0; x < n; x++) {
        const f = next(e, x);
        if (f < 0) continue;
        table[e * n + x] = -1;
        if (next(f, x ^ 1) === e) table[f * n + (x ^ 1)] = -1;
        const [p, q] = [find(e), find(f)];
        if (next(p, x) >= 0) merge(q, next(p, x));
        else if (next(q, x ^ 1) >= 0) merge(p, next(q, x ^ 1));
        else link(p, x, q);
      }
    }
  }
  function define(c: number, x: number): number {
    if (size === limit) {
      full = true;
      return c;
    }
    parent[size] = size;
    live++;
    link(c, x, size);
    return size++;
  }
  /** Traces a word from a coset back to itself; gaps are left open or filled by new cosets. */
  function trace(c: number, w: readonly number[], fill: boolean) {
    let front = c;
    let back = c;
    let i = 0;
    let j = w.length - 1;
    for (;;) {
      for (let d; i <= j && (d = next(front, w[i]!)) >= 0; i++) front = d;
      for (let d; i <= j && (d = next(back, w[j]! ^ 1)) >= 0; j--) back = d;
      if (i > j) {
        if (front !== back) identify(front, back);
        return;
      }
      if (i === j) {
        link(front, w[i]!, back);
        return;
      }
      if (!fill || full) return;
      define(front, w[i]!);
    }
  }
  /** Draws all consequences of the new entries. */
  function followUp() {
    while (news.length) {
      const x = news.pop()!;
      const c = news.pop()!;
      for (const w of startingWith[x]!) if (alive(c)) trace(c, w, false);
      const d = next(c, x);
      if (alive(c) && d >= 0)
        for (const w of startingWith[x ^ 1]!) if (alive(d)) trace(d, w, false);
    }
  }
  for (const w of subgroup) {
    trace(0, reduce(w).map(column), true);
    followUp();
  }
  for (let c = 0; c < size && !full; c++) {
    for (const w of words) {
      if (w.length <= FILL && alive(c) && !full) {
        trace(c, w, true);
        followUp();
      }
    }
    for (let x = 0; x < n; x++) {
      if (alive(c) && !full && next(c, x) < 0) {
        define(c, x);
        followUp();
      }
    }
  }
  return full ? undefined : live;
}

/** The invariant factors other than 1 of the abelianised group; 0 stands for a copy of Z. */
export function abelianisation(rank: number, relators: readonly Word[]): number[] {
  const m = relators.map((w) =>
    Array.from({ length: rank }, (_, i) =>
      w.reduce((n, x) => n + (x === i + 1 ? 1 : x === -i - 1 ? -1 : 0), 0),
    ),
  );
  const factors: number[] = [];
  for (let k = 0; k < rank; k++) {
    for (;;) {
      const cells = m
        .slice(k)
        .flatMap((row, i) => row.slice(k).map((x, j) => ({ x: Math.abs(x), i: i + k, j: j + k })));
      const best = cells.filter((c) => c.x).sort((p, q) => p.x - q.x)[0];
      if (!best) {
        factors.push(...Array<number>(rank - k).fill(0));
        return factors;
      }
      [m[k], m[best.i]] = [m[best.i]!, m[k]!];
      for (const row of m) [row[k], row[best.j]] = [row[best.j]!, row[k]!];
      const pivot = m[k]![k]!;
      for (const row of m.slice(k + 1)) {
        const q = Math.round(row[k]! / pivot);
        for (let j = k; j < rank; j++) row[j]! -= q * m[k]![j]!;
      }
      for (let j = k + 1; j < rank; j++) {
        const q = Math.round(m[k]![j]! / pivot);
        for (const row of m) row[j]! -= q * row[k]!;
      }
      const rest = m.slice(k + 1).find((row) => row.slice(k + 1).some((x) => x % pivot));
      const clean = m.slice(k + 1).every((row) => !row[k]) && m[k]!.slice(k + 1).every((x) => !x);
      if (clean && !rest) {
        if (Math.abs(pivot) > 1) factors.push(Math.abs(pivot));
        break;
      }
      if (clean && rest) for (let j = k; j < rank; j++) m[k]![j]! += rest[j]!;
    }
  }
  return factors;
}
