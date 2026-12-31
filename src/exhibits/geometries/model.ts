/**
 * Spaces made of a surface of constant curvature k with a line, or a circle, over each of its points, where
 * going round an area A of the surface lifts you by 2 t A. Six of Thurston's eight geometries are among them:
 * the products with t = 0, and with a twist the 3-sphere, Nil and the cover of SL(2, R).
 *
 * The surface is drawn so that angles stay and lengths at x are divided by 1 + k |x|^2 / 4. Heights are
 * counted from the level reached by going straight away from the eye.
 */
export type Complex = readonly [number, number];
export interface Space {
  k: number;
  t: number;
}

const times = ([a, b]: Complex, [c, d]: Complex): Complex => [a * c - b * d, a * d + b * c];
const over = (a: Complex, [c, d]: Complex): Complex => {
  const [x, y] = times(a, [c, -d]);
  return [x / (c * c + d * d), y / (c * c + d * d)];
};

/** The tangent of the geometry with curvature K, and the inverse of it for T = 1 / s, all the way round. */
export const tangent = (K: number, x: number) =>
  K > 0
    ? Math.tan(Math.sqrt(K) * x) / Math.sqrt(K)
    : K < 0
      ? Math.tanh(Math.sqrt(-K) * x) / Math.sqrt(-K)
      : x;
export const arc = (K: number, s: number) =>
  K > 1e-9
    ? Math.atan2(Math.sqrt(K), s) / Math.sqrt(K)
    : K < -1e-9
      ? Math.atanh(Math.sqrt(-K) / s) / Math.sqrt(-K)
      : 1 / s;

/** The area of the triangle from 0 to p to q, with a sign. */
export function area(k: number, p: Complex, q: Complex): number {
  const cross = p[0] * q[1] - p[1] * q[0];
  const x = cross / (1 + (k / 4) * (p[0] * q[0] + p[1] * q[1]));
  return Math.abs(k) < 1e-6 ? x / 2 : (2 / k) * Math.atan((k / 4) * x);
}

/** The point p of the surface after the motion that takes 0 to c. */
export const shifted = (k: number, c: Complex, p: Complex): Complex =>
  over(
    [p[0] + c[0], p[1] + c[1]],
    [1 - (k / 4) * (c[0] * p[0] + c[1] * p[1]), -(k / 4) * (c[0] * p[1] - c[1] * p[0])],
  );

/**
 * Where a ray from the eye is: with the share u of its speed along the surface in the direction `way`, and
 * the share w upwards. Seen on the surface it is a circle with the curvature 2 t w / u. The argument is s = 1 / T,
 * where T is twice the tangent of half the angle gone round it, by its curvature.
 */
export function ray({ k, t }: Space, way: number, u: number, w: number, s: number) {
  const bend = (2 * t * w) / u;
  const T = 1 / s;
  const half = (bend * T) / 2;
  const [along, aside] = [T / (1 + half * half), (half * T) / (1 + half * half)];
  const [c, d] = [Math.cos(way), Math.sin(way)];
  const K = (bend * bend + k) / 4;
  const length = arc(K, s);
  // The area between the ray and the straight way: the integral of bend T^2 / (4 + bend^2 T^2) over the length.
  const swept =
    Math.abs(k) > 1e-3
      ? ((2 * bend) / k) * (arc((bend * bend) / 4, s) - length)
      : integral((x) => {
          const y = tangent(K, x);
          return ((bend / 2) * y * y) / (1 + (bend * bend * y * y) / 4);
        }, length);
  return {
    at: [c * along - d * aside, d * along + c * aside] as Complex,
    height: (w * length) / u + t * swept,
    far: length / u,
  };
}

/** Gauss's rule with eight points. */
const RULE = [
  [0.1834346424956498, 0.362683783378362],
  [0.525532409916329, 0.3137066458778873],
  [0.7966664774136267, 0.2223810344533745],
  [0.9602898564975363, 0.1012285362903763],
];
const integral = (f: (x: number) => number, end: number) =>
  RULE.reduce(
    (sum, [x, weight]) => sum + weight * (f((end / 2) * (1 + x)) + f((end / 2) * (1 - x))),
    0,
  ) *
  (end / 2);

/** The eye: over which point, turned how far, and how high above the start. */
export interface Place {
  at: Complex;
  turn: number;
  height: number;
}

/** After a step along the surface, in the frame of the eye, and one upwards. */
export function moved(
  { k, t }: Space,
  { at, turn, height }: Place,
  step: Complex,
  up: number,
): Place {
  const ahead = times([Math.cos(turn), Math.sin(turn)], step);
  const next = shifted(k, at, ahead);
  // How the motion that takes 0 to `at` turns at `ahead`.
  const [re, im] = [
    1 - (k / 4) * (at[0] * ahead[0] + at[1] * ahead[1]),
    -(k / 4) * (at[0] * ahead[1] - at[1] * ahead[0]),
  ];
  return {
    at: next,
    turn: turn - 2 * Math.atan2(im, re),
    height: height + 2 * t * area(k, at, next) + up,
  };
}

/** Where a pillar over `foot` stands for the eye, and the height there of the level 0 of the start. */
export function seen({ k, t }: Space, { at, turn, height }: Place, foot: Complex) {
  const straight = shifted(k, [-at[0], -at[1]], foot);
  return {
    foot: times([Math.cos(turn), -Math.sin(turn)], straight),
    level: -height - 2 * t * area(k, at, foot),
  };
}

/** The circle in the drawing that holds all points within a distance of a point. */
export function disc(k: number, foot: Complex, radius: number) {
  const r = tangent(k / 4, radius);
  const size = foot[0] ** 2 + foot[1] ** 2;
  const share = 1 - ((k * k) / 16) * size * r * r;
  const scale = (1 + (k / 4) * r * r) / share;
  return {
    middle: [foot[0] * scale, foot[1] * scale] as Complex,
    radius: (r * (1 + (k / 4) * size)) / share,
  };
}

export interface Foot {
  foot: Complex;
  /** An angle on the wheel of colours. */
  hue: number;
}

/** The feet of the pillars, in rings of six, twelve ... round the first; none beyond the far side of a sphere. */
export function feet(k: number, apart: number, rings: number): Foot[] {
  const all: Foot[] = [{ foot: [0, 0], hue: 0 }];
  for (let ring = 1; ring <= rings; ring++)
    for (let i = 0; i < 6 * ring; i++) {
      const [side, along] = [Math.floor(i / ring), (i % ring) / ring];
      const corner = (n: number): Complex => [
        Math.cos((n * Math.PI) / 3),
        Math.sin((n * Math.PI) / 3),
      ];
      const [a, b] = [corner(side), corner(side + 1)];
      const p: Complex = [a[0] + along * (b[0] - a[0]), a[1] + along * (b[1] - a[1])];
      const far = Math.hypot(...p) * ring * apart;
      if (k > 0 && far > (0.9 * Math.PI) / Math.sqrt(k)) continue;
      const size = tangent(k / 4, far) / Math.hypot(...p);
      all.push({ foot: [p[0] * size, p[1] * size], hue: Math.atan2(p[1], p[0]) + ring * 0.7 });
    }
  return all;
}

/** From ring to ring on a pillar: over a sphere with a twist, pillars close up, and the rings share them evenly. */
export function rings({ k, t }: Space, wanted: number): number {
  if (k <= 0 || !t) return wanted;
  const round = (8 * Math.PI * t) / k;
  return round / Math.max(1, Math.round(round / wanted));
}

/** The name of the geometry. */
export function name({ k, t }: Space): string {
  if (t === 0) return k > 0 ? 'S² × R' : k < 0 ? 'H² × R' : 'E³';
  if (k > 0) return Math.abs(k - 4 * t * t) < 1e-4 ? 'S³, perfectly round' : 'S³, squashed';
  return k < 0 ? 'Cover of SL₂(R)' : 'Nil';
}
