/**
 * The fibres of the 3-sphere |z|^2 + |w|^2 = 1 in two complex dimensions: the orbits of
 *
 *     (z, w) -> (e^(i p t) z, e^(i q t) w).
 *
 * For p = q = 1 they are great circles, and each stands for a point of an ordinary sphere: this is Hopf's
 * fibration. For other whole numbers without a common factor nearly all fibres are torus knots.
 */
export interface Fibre {
  /** Latitude from 0 to pi: |z| = cos and |w| = sin of half of it. */
  latitude: number;
  longitude: number;
}

export type Point = [number, number, number, number];

/** The point at time t on the fibre over a point of the base. */
export function onFibre({ latitude, longitude }: Fibre, p: number, q: number, t: number): Point {
  const [a, b] = [Math.cos(latitude / 2), Math.sin(latitude / 2)];
  // The longitude is the difference of the two angles, as the base sees them.
  const [u, v] = [p * t, q * t + longitude / p];
  return [a * Math.cos(u), a * Math.sin(u), b * Math.cos(v), b * Math.sin(v)];
}

/** Hopf's map, for p = q = 1: which point of the sphere a point of the 3-sphere stands for. */
export function base([x, y, u, v]: Point): [number, number, number] {
  return [2 * (x * u + y * v), 2 * (x * v - y * u), x * x + y * y - u * u - v * v];
}

/** Gauss's integral for how often two closed curves in space wind round one another. */
export function linking(a: (t: number) => number[], b: (t: number) => number[], n = 240): number {
  const h = (2 * Math.PI) / n;
  const curve = (f: (t: number) => number[]) =>
    Array.from({ length: n }, (_, i) => {
      const [here, next] = [f(i * h), f((i + 1) * h)];
      return { at: here.map((x, j) => (x + next[j]) / 2), step: next.map((x, j) => x - here[j]) };
    });
  const [one, two] = [curve(a), curve(b)];
  let sum = 0;
  for (const { at: p, step: d } of one)
    for (const { at: q, step: e } of two) {
      const [x, y, z] = p.map((c, i) => c - q[i]);
      const [u, v, w] = [
        d[1] * e[2] - d[2] * e[1],
        d[2] * e[0] - d[0] * e[2],
        d[0] * e[1] - d[1] * e[0],
      ];
      sum += (x * u + y * v + z * w) / (x * x + y * y + z * z) ** 1.5;
    }
  return sum / (4 * Math.PI);
}

/** The projection of the 3-sphere to space that keeps angles, from the point where the last coordinate is 1. */
export const project = ([x, y, z, w]: readonly number[]) => [x, y, z].map((c) => c / (1.0001 - w));

/** Families of points of the base, and with them of fibres. */
export type Family = 'rings' | 'spiral' | 'flower' | 'sphere';
export const FAMILIES: Record<Family, string> = {
  rings: 'Circles of latitude',
  spiral: 'A spiral from a pole',
  flower: 'A flower',
  sphere: 'All over the sphere',
};

export function family(kind: Family, count: number): Fibre[] {
  return Array.from({ length: count }, (_, i): Fibre => {
    const s = (i + 0.5) / count;
    const turn = 2 * Math.PI * s;
    if (kind === 'rings') {
      const ring = i % 4;
      // The outer rings are open, so that one sees what is within.
      const whole = [1, 0.86, 0.72, 0.6][ring];
      return {
        latitude: [0.42, 0.86, 1.3, 1.78][ring],
        longitude: 2.2 + (2 * Math.PI * whole * Math.floor(i / 4)) / (count / 4),
      };
    }
    if (kind === 'spiral') return { latitude: Math.PI * (0.05 + 0.62 * s), longitude: 4 * turn };
    if (kind === 'flower')
      return { latitude: Math.PI * (0.36 + 0.2 * Math.cos(5 * turn)), longitude: turn };
    return { latitude: Math.acos(1 - 1.75 * s), longitude: Math.PI * (3 - Math.sqrt(5)) * i };
  });
}
