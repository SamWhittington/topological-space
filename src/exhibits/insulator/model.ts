/**
 * The simplest topological insulator, after Qi, Wu and Zhang. To each momentum k on a torus belongs a vector
 *
 *     d(k) = (sin kx, sin ky, m + cos kx + cos ky),
 *
 * and the two energies are |d| and -|d|. The Chern number of the lower one is how often the surface d wraps
 * round the origin, with the other sign.
 */
export type Triple = [number, number, number];

export const vector = (m: number, x: number, y: number): Triple => [
  Math.sin(x),
  Math.sin(y),
  m + Math.cos(x) + Math.cos(y),
];

const dot = (a: Triple, b: Triple) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Triple, b: Triple): Triple => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

/** How often the surface wraps round the origin, by the solid angles of its triangles. */
export function wraps(m: number, n = 24): number {
  const at = (i: number, j: number): Triple => {
    const d = vector(m, ((i + 0.31) * 2 * Math.PI) / n, ((j + 0.17) * 2 * Math.PI) / n);
    const size = Math.hypot(...d);
    return [d[0] / size, d[1] / size, d[2] / size];
  };
  const solid = (a: Triple, b: Triple, c: Triple) =>
    2 * Math.atan2(dot(a, cross(b, c)), 1 + dot(a, b) + dot(b, c) + dot(c, a));
  let total = 0;
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const [a, b, c, d] = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)];
      total += solid(a, b, c) + solid(a, c, d);
    }
  return Math.round(total / (4 * Math.PI)) + 0;
}

/** Half the gap between the energies: the least |d|, which is at a corner of the torus or on a line between. */
export function gap(m: number): number {
  const corners = [m + 2, m, m - 2].map(Math.abs);
  return Math.min(...corners, 1);
}

/** A crystal of so many atoms, some of them missing, with two complex numbers at each atom. */
export interface Crystal {
  wide: number;
  deep: number;
  there(x: number, y: number): boolean;
}

/** By atom: real and imaginary part of the one number, and of the other. */
export type Wave = Float64Array;
export const wave = ({ wide, deep }: Crystal): Wave => new Float64Array(4 * wide * deep);

/** out = H psi, with m at each atom, and (sz + sx / i) / 2 and (sz + sy / i) / 2 from its neighbours. */
export function energy({ wide, deep, there }: Crystal, m: number, psi: Wave, out: Wave): void {
  for (let y = 0; y < deep; y++)
    for (let x = 0; x < wide; x++) {
      const at = 4 * (y * wide + x);
      if (!there(x, y)) continue;
      let [a, b, c, d] = [m * psi[at], m * psi[at + 1], -m * psi[at + 2], -m * psi[at + 3]];
      const from = (i: number, j: number, side: 1 | -1, along: boolean) => {
        if (i < 0 || j < 0 || i >= wide || j >= deep || !there(i, j)) return;
        const k = 4 * (j * wide + i);
        const [p, q, r, s] = [psi[k] / 2, psi[k + 1] / 2, psi[k + 2] / 2, psi[k + 3] / 2];
        // sx / i turns by a quarter in the complex plane, and sy / i does not.
        a += p + (along ? side * s : -side * r);
        b += q - (along ? side * r : side * s);
        c += -r + (along ? side * q : side * p);
        d += -s - (along ? side * p : -side * q);
      };
      from(x + 1, y, 1, true);
      from(x - 1, y, -1, true);
      from(x, y + 1, 1, false);
      from(x, y - 1, -1, false);
      [out[at], out[at + 1], out[at + 2], out[at + 3]] = [a, b, c, d];
    }
}

export const STEP = 0.12;
/** A tap lasts so long that its energy, zero, is known better than the gap is wide. */
const TAP = 5;
export const TAPS_AT = 3 * TAP;
/** The share of the wave that is lost in a unit of time. */
const LOSS = 0.004;

/** The wave in a crystal that is tapped once at one atom. */
export class Tapped {
  time = 0;
  now: Wave;
  private last: Wave;
  private change: Wave;
  constructor(
    readonly crystal: Crystal,
    readonly m: number,
    readonly at: readonly [number, number],
  ) {
    [this.now, this.last, this.change] = [wave(crystal), wave(crystal), wave(crystal)];
  }

  /** psi' = -i H psi, by leaps of two steps over the middle, which keep its size. */
  step(): void {
    const { crystal, m, now, last, change } = this;
    energy(crystal, m, now, change);
    const k = 4 * (this.at[1] * crystal.wide + this.at[0]);
    const tap = Math.exp(-(((this.time - TAPS_AT) / TAP) ** 2) / 2) / TAP;
    change[k] += tap;
    const keep = 1 - LOSS * 2 * STEP;
    for (let i = 0; i < now.length; i += 2) {
      const [re, im] = [change[i], change[i + 1]];
      last[i] = last[i] * keep + 2 * STEP * im;
      last[i + 1] = last[i + 1] * keep - 2 * STEP * re;
    }
    [this.now, this.last] = [last, now];
    this.time += STEP;
  }

  run(until: number): this {
    while (this.time < until) this.step();
    return this;
  }
}
