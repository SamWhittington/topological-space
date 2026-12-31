import { add, mul, polar, re } from './complex';
import type { C, C2 } from './complex';
import type { Word } from './group';

/**
 * Generators of the fundamental group of U. Cut U along the walls 'u1 is real' and 'u2 lies on the
 * ray from q away from 0' for q = 1, 1/u1, 1/(1+u1). Two contractible chambers remain, Im u1 > 0
 * and Im u1 < 0. A path is read as the list of walls it crosses:
 * 1, 3, 5: the rays of 1, 1/u1, 1/(1+u1), anticlockwise, while Im u1 > 0; 2, 4, 6: for Im u1 < 0;
 * 7: from the upper to the lower chamber where u1 > 0. Crossing where u1 < 0 gives no letter.
 */
export const CUT = 7;

/** The real functions whose zeros contain the walls; u2 / q is `ratios[i]`. */
const ratios = ([u, v]: C2): C[] => [v, mul(u, v), mul(add(re(1), u), v)];

/** The walls crossed on a short step from u to v. */
function lettersBetween(u: C2, v: C2): number[] {
  const letters: number[] = [];
  const side = u[0][1] > 0 ? 1 : 2;
  const [before, after] = [ratios(u), ratios(v)];
  before.forEach((z, i) => {
    const w = after[i]!;
    if (z[1] > 0 === w[1] > 0) return;
    const at = z[0] + ((w[0] - z[0]) * z[1]) / (z[1] - w[1]);
    if (at > 1) letters.push((2 * i + side) * (w[1] > 0 ? 1 : -1));
  });
  if (u[0][1] > 0 !== v[0][1] > 0) {
    letters.push(u[0][0] < 0 ? 0 : side === 1 ? CUT : -CUT);
  }
  return letters;
}

/** The word of a path [0, 1] -> U, refined until no step crosses two walls. */
export function wordOfPath(path: (t: number) => C2, steps = 400): Word {
  const word: number[] = [];
  function walk(s: number, t: number, u: C2, v: C2, depth: number) {
    const letters = lettersBetween(u, v);
    if (letters.length < 2) {
      word.push(...letters.filter((x) => x));
      return;
    }
    if (depth > 40) throw new Error('path meets two walls at once');
    const middle = (s + t) / 2;
    const w = path(middle);
    walk(s, middle, u, w, depth + 1);
    walk(middle, t, w, v, depth + 1);
  }
  let u = path(0);
  for (let i = 0; i < steps; i++) {
    const v = path((i + 1) / steps);
    walk(i / steps, (i + 1) / steps, u, v, 0);
    u = v;
  }
  return word;
}

/** A small loop around the place where u1 = x is real and u2 = y / q lies on the ray of q. */
function wallLoop(x: number, q: 0 | 1 | 2, y: number): Word {
  return wordOfPath((t) => {
    const [a, b] = polar(1e-3, 2 * Math.PI * t + 0.1);
    const u: C = [x, a];
    const base = [re(1), u, add(re(1), u)][q]!;
    const n = base[0] ** 2 + base[1] ** 2;
    return [u, mul([y, b], [base[0] / n, -base[1] / n])];
  });
}
/** Relations of the fundamental group of U: one for every place where two walls cross. */
export function relationsOfU(): Word[] {
  const relations: Word[] = [];
  for (const x of [-2, -0.5, 0.5, 2]) {
    const slopes = [1, x, 1 + x];
    slopes.forEach((slope, q) => {
      // u2 = y / slope runs from 1/slope outwards; stop in each gap between the points 1/slope'
      const others = slopes
        .map((s) => slope / s)
        .filter((r) => r > 1)
        .sort((r, s) => r - s);
      const stops = [1, ...others];
      stops.forEach((r, i) => {
        relations.push(wallLoop(x, q as 0 | 1 | 2, (r + (stops[i + 1] ?? 3 * r)) / 2));
      });
    });
  }
  return relations;
}
