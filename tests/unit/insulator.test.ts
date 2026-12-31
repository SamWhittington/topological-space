import { describe, expect, it } from 'vitest';
import {
  type Crystal,
  energy,
  gap,
  Tapped,
  vector,
  type Wave,
  wave,
  wraps,
} from '../../src/exhibits/insulator/model';

type Complex = [number, number];
const times = ([a, b]: Complex, [c, d]: Complex): Complex => [a * c - b * d, a * d + b * c];

/** The Chern number of the lower band by the method of Fukui, Hatsugai and Suzuki, from its states alone. */
function chern(m: number, n = 12): number {
  const state = (i: number, j: number): [Complex, Complex] => {
    const [x, y, z] = vector(m, (2 * Math.PI * i) / n + 0.1, (2 * Math.PI * j) / n + 0.2);
    const size = Math.hypot(x, y, z);
    return z < 0
      ? [
          [z - size, 0],
          [x, y],
        ]
      : [
          [-x, y],
          [z + size, 0],
        ];
  };
  const link = (a: [Complex, Complex], b: [Complex, Complex]): Complex => {
    const [p, q] = a.map(([re, im], i) => times([re, -im], b[i]));
    return [p[0] + q[0], p[1] + q[1]];
  };
  let total = 0;
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const round = [state(i, j), state(i + 1, j), state(i + 1, j + 1), state(i, j + 1)];
      const [re, im] = round.map((s, k) => link(s, round[(k + 1) % 4])).reduce(times);
      total += Math.atan2(im, re);
    }
  return total / (2 * Math.PI);
}

describe('the surface round the lamp', () => {
  it('wraps the lamp as often as the Chern number of the states says', () => {
    for (const [m, times] of [
      [-3, 0],
      [-1.4, 1],
      [-0.3, 1],
      [0.5, -1],
      [1.8, -1],
      [2.4, 0],
    ]) {
      expect(Math.abs(wraps(m))).toBe(Math.abs(times));
      expect(chern(m)).toBeCloseTo(-wraps(m), 9);
    }
  });

  it('touches the lamp only at m = -2, 0 and 2', () => {
    for (let m = -3; m <= 3; m += 0.25) {
      let least = Infinity;
      for (let i = 0; i < 120; i++)
        for (let j = 0; j < 120; j++)
          least = Math.min(least, Math.hypot(...vector(m, (i * Math.PI) / 60, (j * Math.PI) / 60)));
      expect(gap(m)).toBeCloseTo(least, 2);
    }
  });
});

const crystal = (wide: number, deep: number, there: Crystal['there'] = () => true): Crystal => ({
  wide,
  deep,
  there,
});

describe('the crystal', () => {
  it('has the energies of its momenta', () => {
    // A plane wave in the middle of a crystal gains the matrix d(k).
    const [m, kx, ky] = [0.7, 0.9, -1.3];
    const c = crystal(5, 5);
    const psi = wave(c);
    const spinor: [Complex, Complex] = [
      [0.6, 0.2],
      [-0.3, 0.7],
    ];
    for (let y = 0; y < 5; y++)
      for (let x = 0; x < 5; x++) {
        const turn: Complex = [Math.cos(kx * x + ky * y), Math.sin(kx * x + ky * y)];
        psi.set(
          spinor.flatMap((s) => times(turn, s)),
          4 * (5 * y + x),
        );
      }
    const out = wave(c);
    energy(c, m, psi, out);
    const at = 4 * (5 * 2 + 2);
    const [x, y, z] = vector(m, kx, ky);
    const [a, b]: Complex[] = [
      [psi[at], psi[at + 1]],
      [psi[at + 2], psi[at + 3]],
    ];
    const [low, high] = [times([x, -y], b), times([x, y], a)];
    const right = [z * a[0] + low[0], z * a[1] + low[1], high[0] - z * b[0], high[1] - z * b[1]];
    right.forEach((r, i) => expect(out[at + i]).toBeCloseTo(r, 12));
  });

  const size = (psi: Wave, wide: number, where: (x: number, y: number) => boolean) => {
    let sum = 0;
    for (let i = 0; i < psi.length; i += 4)
      if (where((i / 4) % wide, Math.floor(i / 4 / wide)))
        sum += psi[i] ** 2 + psi[i + 1] ** 2 + psi[i + 2] ** 2 + psi[i + 3] ** 2;
    return sum;
  };
  const [WIDE, DEEP] = [40, 16];
  const edge = (x: number, y: number) => Math.min(x, y, WIDE - 1 - x, DEEP - 1 - y) < 4;

  it('sends a tap along its edge, one way only, and the other way for the other sign', () => {
    for (const m of [1, -1]) {
      const { now } = new Tapped(crystal(WIDE, DEEP), m, [20, 0]).run(26);
      const all = size(now, WIDE, () => true);
      expect(size(now, WIDE, edge) / all).toBeGreaterThan(0.9);
      const right = size(now, WIDE, (x) => x > 20) / all;
      expect(wraps(m) < 0 ? right : 1 - right).toBeGreaterThan(0.95);
    }
  });

  it('sends nothing where the Chern number is zero', () => {
    const at = (m: number) =>
      size(new Tapped(crystal(WIDE, DEEP), m, [20, 0]).run(40).now, WIDE, () => true);
    expect(at(3)).toBeLessThan(0.01 * at(1));
  });

  it('leads the wave round a notch, with nothing thrown back', () => {
    const cut = (x: number, y: number) => !(x >= 27 && x < 32 && y < 5);
    const { now } = new Tapped(crystal(WIDE, DEEP, cut), 1, [20, 0]).run(48);
    const all = size(now, WIDE, () => true);
    expect(size(now, WIDE, (x) => x >= 32) / all).toBeGreaterThan(0.9);
    expect(size(now, WIDE, (x) => x < 20) / all).toBeLessThan(0.02);
  });
});
