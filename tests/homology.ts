/** The first homology group of a glued cell: one generator for each pair of faces, one relation for each edge. */
import type { Cell } from '../src/maths/cell';
import { add, apply, dot, type Mat, multiply, type Vec, IDENTITY } from '../src/maths/geometry';

const near = (a: Mat, b: Mat) =>
  a.every((row, i) => row.every((x, j) => Math.abs(x - b[i][j]) < 1e-6));

export function homology({ faces, edges }: Cell): { rank: number; torsion: number[] } {
  const partner = faces.map((f) =>
    faces.findIndex((g) => near(multiply(f.glue, g.glue), IDENTITY)),
  );
  // Through face i goes the generator i, and through its partner the inverse.
  const word = (i: number) => {
    const row: number[] = faces.map(() => 0);
    if (i < partner[i]) row[i] = 1;
    else row[partner[i]] = -1;
    return row;
  };
  const rows = edges.map(({ ends, faces: [first] }) => {
    // Walk round the edge: out through a wall, and on to the other wall at the edge on that side.
    let middle: Vec = add(ends[0], ends[1]);
    let through = first;
    const start = middle;
    const sum: number[] = faces.map(() => 0);
    const same = (a: Vec, b: Vec) => a.every((x, i) => Math.abs(x - b[i]) < 1e-6);
    do {
      word(through).forEach((x, i) => (sum[i] += x));
      middle = apply(faces[through].glue, middle);
      const came = partner[through];
      through = faces.findIndex(
        ({ plane }, i) => i !== came && Math.abs(dot(plane, middle)) < 1e-6,
      );
    } while (!(same(middle, start) && through === first));
    return sum;
  });
  const generators = faces.map((_, i) => i).filter((i) => i < partner[i]);
  const matrix = rows.map((row) => generators.map((g) => row[g]));
  const divisors = smith(matrix);
  return {
    rank: generators.length - divisors.length,
    torsion: divisors.filter((x) => x > 1),
  };
}

/** The elementary divisors of an integer matrix, each a divisor of the next. */
function smith(m: number[][]): number[] {
  const out: number[] = [];
  while (m.length && m[0].length) {
    let least: [number, number] | undefined;
    m.forEach((row, i) =>
      row.forEach((x, j) => {
        if (x && (!least || Math.abs(x) < Math.abs(m[least[0]][least[1]]))) least = [i, j];
      }),
    );
    if (!least) break;
    const [r, c] = least;
    const pivot = m[r][c];
    m = m.map((row, i) =>
      i === r ? row : row.map((x, j) => x - Math.round(row[c] / pivot) * m[r][j]),
    );
    m = m.map((row) => {
      const factor = (j: number) => Math.round(m[r][j] / pivot);
      return row.map((x, j) => (j === c ? x : x - factor(j) * row[c]));
    });
    if (m.some((row, i) => i !== r && row[c]) || m[r].some((x, j) => j !== c && x)) continue;
    const off = m.findIndex((row, i) => i !== r && row.some((x) => x % pivot));
    if (off >= 0) {
      m[r] = m[r].map((x, j) => x + m[off][j]);
      continue;
    }
    out.push(Math.abs(pivot));
    m = m.filter((_, i) => i !== r).map((row) => row.filter((_, j) => j !== c));
  }
  return out;
}
