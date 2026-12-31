/** The tones of a surface: the lowest eigenvalues of its Laplacian, and the shapes in which it swings. */
import { area, type Mesh } from './surface';

export interface Tones {
  values: number[];
  /** One for each value, over the points of the closed surface; with mean square one. */
  shapes: Float64Array[];
}

/** By linear elements. The energy of a function is the same in the disc as in the hyperbolic plane; only areas differ. */
function matrices({ points, triangles, own, size }: Mesh) {
  const mass = new Float64Array(size);
  const links = new Map<number, number>();
  for (const [a, b, c] of triangles) {
    const share = area(points[a], points[b], points[c]) / 3;
    for (const p of [a, b, c]) mass[own[p]] += share;
    for (const [p, q, r] of [
      [a, b, c],
      [b, c, a],
      [c, a, b],
    ]) {
      const [u, v] = [q, r].map((x) => [points[x][0] - points[p][0], points[x][1] - points[p][1]]);
      const cotangent = (u[0] * v[0] + u[1] * v[1]) / Math.abs(u[0] * v[1] - u[1] * v[0]);
      const [i, j] = [own[q], own[r]].sort((x, y) => x - y);
      if (i !== j) links.set(i * size + j, (links.get(i * size + j) ?? 0) + cotangent / 2);
    }
  }
  // The symmetric form M^(-1/2) K M^(-1/2).
  const root = mass.map((m) => 1 / Math.sqrt(m));
  const [from, to] = [new Int32Array(links.size), new Int32Array(links.size)];
  const weight = new Float64Array(links.size);
  const middle = new Float64Array(size);
  [...links].forEach(([key, w], n) => {
    const [i, j] = [Math.floor(key / size), key % size];
    [from[n], to[n], weight[n]] = [i, j, w * root[i] * root[j]];
    middle[i] += w * root[i] * root[i];
    middle[j] += w * root[j] * root[j];
  });
  const apply = (x: Float64Array, y: Float64Array) => {
    for (let i = 0; i < size; i++) y[i] = middle[i] * x[i];
    for (let n = 0; n < weight.length; n++) {
      y[from[n]] -= weight[n] * x[to[n]];
      y[to[n]] -= weight[n] * x[from[n]];
    }
  };
  // No eigenvalue is larger than twice the largest entry on the diagonal.
  return { apply, root, most: 2 * middle.reduce((a, b) => Math.max(a, b), 0) };
}

const dot = (a: Float64Array, b: Float64Array) => {
  let sum = 0;
  for (let i = 0; i < a.length; i++) sum += a[i] * b[i];
  return sum;
};

/** The first `count` tones, by letting a block of functions through a filter that keeps the low ones. */
export function tones(mesh: Mesh, count: number, rounds = 4, degree = 70): Tones {
  const { apply, root, most } = matrices(mesh);
  const { size } = mesh;
  const block = count + 10;
  let seed = 7;
  const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5;
  let shapes = Array.from({ length: block }, () => Float64Array.from({ length: size }, chance));
  let values: number[] = [];
  // Weyl: about as many tones lie below x as x * area / 4 pi, and the area is 4 pi. Those above are let fade.
  const edge = block * 1.15;
  for (let round = 0; round < rounds; round++) {
    const [centre, half] = [(most + edge) / 2, (most - edge) / 2];
    shapes = shapes.map((x) => {
      // Chebyshev's polynomial is small between `edge` and `most`, and large below.
      let [last, now] = [x, new Float64Array(size)];
      apply(last, now);
      for (let i = 0; i < size; i++) now[i] = (now[i] - centre * last[i]) / half;
      for (let k = 1; k < degree; k++) {
        const next = new Float64Array(size);
        apply(now, next);
        for (let i = 0; i < size; i++) next[i] = (2 * (next[i] - centre * now[i])) / half - last[i];
        [last, now] = [now, next];
      }
      return now;
    });
    orthonormal(shapes);
    const images = shapes.map((x) => {
      const y = new Float64Array(size);
      apply(x, y);
      return y;
    });
    const small = shapes.map((x) => images.map((y) => dot(x, y)));
    const solved = diagonal(small);
    values = solved.values;
    shapes = solved.vectors.map((v) => {
      const mixed = new Float64Array(size);
      v.forEach((c, j) => {
        for (let i = 0; i < size; i++) mixed[i] += c * shapes[j][i];
      });
      return mixed;
    });
  }
  const scale = Math.sqrt(4 * Math.PI);
  return {
    values: values.slice(0, count).map((x) => Math.max(0, x)),
    shapes: shapes.slice(0, count).map((x) => x.map((v, i) => v * root[i] * scale)),
  };
}

/** Gram and Schmidt's method, twice for safety. */
function orthonormal(list: Float64Array[]): void {
  list.forEach((x, n) => {
    for (let twice = 0; twice < 2; twice++) {
      for (let m = 0; m < n; m++) {
        const c = dot(x, list[m]);
        for (let i = 0; i < x.length; i++) x[i] -= c * list[m][i];
      }
      const size = 1 / Math.sqrt(dot(x, x));
      for (let i = 0; i < x.length; i++) x[i] *= size;
    }
  });
}

/** Jacobi's method for a small symmetric matrix; the eigenvalues in order, and their vectors. */
function diagonal(matrix: number[][]) {
  const n = matrix.length;
  const a = matrix.map((row) => [...row]);
  const v = a.map((_, i) => a.map((__, j): number => (i === j ? 1 : 0)));
  for (let sweep = 0; sweep < 30; sweep++) {
    let off = 0;
    for (let p = 0; p < n; p++)
      for (let q = p + 1; q < n; q++) {
        off += a[p][q] ** 2;
        if (Math.abs(a[p][q]) < 1e-14) continue;
        const theta = (a[q][q] - a[p][p]) / (2 * a[p][q]);
        const t = Math.sign(theta || 1) / (Math.abs(theta) + Math.hypot(theta, 1));
        const c = 1 / Math.hypot(t, 1);
        const s = t * c;
        for (let k = 0; k < n; k++)
          [a[k][p], a[k][q]] = [c * a[k][p] - s * a[k][q], s * a[k][p] + c * a[k][q]];
        for (let k = 0; k < n; k++)
          [a[p][k], a[q][k]] = [c * a[p][k] - s * a[q][k], s * a[p][k] + c * a[q][k]];
        for (const row of v) [row[p], row[q]] = [c * row[p] - s * row[q], s * row[p] + c * row[q]];
      }
    if (off < 1e-18) break;
  }
  const order = a.map((_, i) => i).sort((i, j) => a[i][i] - a[j][j]);
  return { values: order.map((i) => a[i][i]), vectors: order.map((i) => v.map((row) => row[i])) };
}
