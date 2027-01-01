/**
 * A torus times a line, where one storey is glued to the next by a matrix of whole numbers. Height changes the
 * torus by exp(z M), so that ds^2 = |exp(-z M) dp|^2 + dz^2, and after one storey it fits itself again. With M = 0
 * this is flat space, with M^2 = 0 Nil, and with M^2 = 1 Sol.
 */
export type Pair = readonly [number, number];
/** A matrix of two rows. */
export type Square = readonly [number, number, number, number];
export type Triple = readonly [number, number, number];

export const times = ([a, b, c, d]: Square, [e, f, g, h]: Square): Square => [
  a * e + b * g,
  a * f + b * h,
  c * e + d * g,
  c * f + d * h,
];
export const on = ([a, b, c, d]: Square, [x, y]: Pair): Pair => [a * x + b * y, c * x + d * y];
export const inverse = ([a, b, c, d]: Square): Square => {
  const size = a * d - b * c;
  return [d / size, -b / size, -c / size, a / size];
};
const turned = ([a, b, c, d]: Square): Square => [a, c, b, d];
const ONE: Square = [1, 0, 0, 1];

export interface Tower {
  name: 'Flat' | 'Nil' | 'Sol';
  /** How the torus changes with height. */
  M: Square;
  /** The height of a storey. */
  tall: number;
  /** In its columns the two ways round the torus, as they lie at the height 0. */
  basis: Square;
  /** What a storey up does to directions, seen in the frame that height carries along: a turn or a half turn. */
  hand: Square;
}

/** The side of a torus that is a square, and the height of a storey where the matrix leaves it open. */
const SIDE = 1.15;
const TALL = 1.15;

/** exp(z M). */
export function grown([a, b, c, d]: Square, z: number): Square {
  const [C, S] = a ? [Math.cosh(z), Math.sinh(z)] : [1, z];
  return [C + S * a, S * b, S * c, C + S * d];
}

/** Of area SIDE^2, and as near to a square as the changes that keep M alike allow. */
function settled(rows: Square, M: Square): Square {
  let [a, b, c, d] = rows;
  if (M[0]) {
    const s = Math.sqrt(Math.hypot(c, d) / Math.hypot(a, b));
    [a, b, c, d] = [a * s, b * s, c / s, d / s];
  } else {
    const s = (a * c + b * d) / (c * c + d * d);
    [a, b] = [a - s * c, b - s * d];
  }
  const scale = SIDE / Math.sqrt(Math.abs(a * d - b * c));
  const side = a * d - b * c > 0 ? scale : -scale;
  return [a * side, b * side, c * scale, d * scale];
}

/** The space that a matrix of whole numbers with the determinant 1 makes. */
export function tower(A: Square): Tower {
  const [a, b, c, d] = A;
  const trace = a + d;
  const sign = trace < 0 ? -1 : 1;
  const half: Square = [sign, 0, 0, sign];
  if (Math.abs(trace) > 2) {
    const long = (Math.abs(trace) + Math.sqrt(trace * trace - 4)) / 2;
    // Rows that A multiplies by 1 / long and by long, up to the sign.
    const row = (l: number): Pair => (c ? [c, l * sign - a] : b ? [l * sign - d, b] : [0, 0]);
    const M: Square = [-1, 0, 0, 1];
    return {
      name: 'Sol',
      M,
      tall: Math.log(long),
      basis: settled([...row(1 / long), ...row(long)], M),
      hand: half,
    };
  }
  if (Math.abs(trace) === 2) {
    const N: Square = [a * sign - 1, b * sign, c * sign, d * sign - 1];
    const row: Pair = N[0] || N[1] ? [N[0], N[1]] : [N[2], N[3]];
    const much = gcd(row[0], row[1]);
    if (!much)
      return { name: 'Flat', M: [0, 0, 0, 0], tall: TALL, basis: settled(ONE, ONE), hand: half };
    // The second row does not change, and the first gains some of it.
    const low: Pair = [row[0] / much, row[1] / much];
    const top: Pair = [low[1], -low[0]];
    const size = low[0] ** 2 + low[1] ** 2;
    const gain = (on(turned(N), top)[0] * low[0] + on(turned(N), top)[1] * low[1]) / size;
    const M: Square = [0, gain / size / TALL, 0, 0];
    return {
      name: 'Nil',
      M,
      tall: TALL,
      basis: settled([...over(top, size), ...low], M),
      hand: half,
    };
  }
  // A keeps the form c x^2 + (d - a) x y - b y^2; its root is the basis, in which A is a turn.
  const up = Math.sign(c);
  const [x, y, z] = [c * up, ((d - a) * up) / 2, -b * up];
  const root = Math.sqrt(x * z - y * y);
  const scale = SIDE / Math.sqrt(root);
  const basis: Square = [
    scale * Math.sqrt(x),
    (scale * y) / Math.sqrt(x),
    0,
    (scale * root) / Math.sqrt(x),
  ];
  return {
    name: 'Flat',
    M: [0, 0, 0, 0],
    tall: TALL,
    basis,
    hand: times(times(basis, A), inverse(basis)),
  };
}
const over = ([x, y]: Pair, s: number): Pair => [x / s, y / s];
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));

/** Whether the ways round the torus stay short enough to be seen as a room. */
export function fits(A: Square): boolean {
  const {
    basis: [a, b, c, d],
    M,
    tall,
  } = tower(A);
  return (
    Math.max(Math.hypot(a, c), Math.hypot(b, d)) < 2.6 * SIDE && tall < 2 && Math.abs(M[1]) < 2.8
  );
}

/** Where something is, and which way it goes in the frame that height carries along; `way` has the length 1. */
export interface State {
  at: Pair;
  z: number;
  way: Triple;
}
/** Along the way: q' = w M^T q and w' = -q . M q, for the way (q, w). */
export function slope(M: Square, { z, way: [q, r, w] }: State): [Pair, number, Triple] {
  const [u, v] = on(turned(M), [q, r]);
  return [on(grown(M, z), [q, r]), w, [w * u, w * v, -(q * u + r * v)]];
}

/** A step along a geodesic, by the rule of Runge and Kutta. */
export function stepped(M: Square, from: State, h: number): State {
  const ahead = ([p, z, v]: ReturnType<typeof slope>, s: number): State => ({
    at: [from.at[0] + s * p[0], from.at[1] + s * p[1]],
    z: from.z + s * z,
    way: [from.way[0] + s * v[0], from.way[1] + s * v[1], from.way[2] + s * v[2]],
  });
  const a = slope(M, from);
  const b = slope(M, ahead(a, h / 2));
  const c = slope(M, ahead(b, h / 2));
  const d = slope(M, ahead(c, h));
  const mix = (f: (x: typeof a) => number) => (f(a) + 2 * f(b) + 2 * f(c) + f(d)) / 6;
  return ahead(
    [
      [mix((x) => x[0][0]), mix((x) => x[0][1])],
      mix((x) => x[1]),
      [mix((x) => x[2][0]), mix((x) => x[2][1]), mix((x) => x[2][2])],
    ],
    h,
  );
}

/** How a direction turns in that frame while it is carried, without turning, along the way v. */
export function carried([a, b, c, d]: Square, [q, r, w]: Triple, [x, y, z]: Triple): Triple {
  const [side, twist] = [(b + c) / 2, (c - b) / 2];
  const [u, v] = [a * q + side * r, side * q + d * r];
  return [z * u + w * twist * y, z * v - w * twist * x, -(u * x + v * y)];
}

/** The same place, in the storey round the height 0 and near the middle of its torus; with the turn this took. */
export function home({ M, tall, basis, hand }: Tower, at: Pair, z: number) {
  const storey = Math.round(z / tall);
  let [p, turn]: [Pair, Square] = [at, ONE];
  const way = storey > 0 ? inverse(hand) : hand;
  for (let i = 0; i < Math.abs(storey); i++) turn = times(way, turn);
  p = on(grown(M, -storey * tall), on(turn, p));
  const c = on(inverse(basis), p).map(Math.round) as unknown as Pair;
  const [x, y] = on(basis, c);
  return { at: [p[0] - x, p[1] - y] as Pair, z: z - storey * tall, turn };
}

/** How thick the beams are, and the balls where they meet. */
export const BEAM = 0.03;
export const BALL = 0.06;

/** How far a place in the storey round the height 0 is from the beams, near to them. */
export function gap({ M, basis }: Tower, at: Pair, z: number): number {
  const down = grown(M, -z);
  const c = on(inverse(basis), at);
  const away = (i: 0 | 1) => {
    const long = Math.hypot(basis[1 - i], basis[3 - i]);
    return (Math.abs(c[i] - Math.round(c[i])) * SIDE ** 2) / long;
  };
  let post = Infinity;
  for (let i = -5; i <= 5; i++)
    for (let j = -5; j <= 5; j++) {
      const [x, y] = on(basis, [Math.round(c[0]) + i, Math.round(c[1]) + j]);
      post = Math.min(post, Math.hypot(...on(down, [at[0] - x, at[1] - y])));
    }
  return Math.min(
    post - BEAM,
    Math.hypot(post, z) - BALL,
    Math.hypot(Math.min(away(0), away(1)), z) - BEAM,
  );
}
