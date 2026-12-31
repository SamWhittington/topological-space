import { describe, expect, it } from 'vitest';
import { phaseAt, surface, type Triple } from '../../src/exhibits/eversion/model';

const cross = (a: number[], b: number[]) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const minus = (a: number[], b: number[]) => a.map((x, i) => x - b[i]);
const size = (a: number[]) => Math.hypot(...a);
const times = Array.from({ length: 81 }, (_, i) => i / 40 - 1);

/** The normal of the surface as a map of the round sphere: it is 0 only where that is creased. */
function normal(n: number, time: number, latitude: number, longitude: number) {
  const phase = phaseAt(time);
  // On the sphere itself, in a frame turned with the longitude, so that the poles are points like others.
  const h = 1e-5;
  const [c, s] = [Math.cos(latitude), Math.sin(latitude)];
  const at = (u: number, v: number): Triple => {
    const p = [c * Math.cos(longitude), c * Math.sin(longitude), s];
    const [east, north] = [
      [-Math.sin(longitude), Math.cos(longitude), 0],
      [-s * Math.cos(longitude), -s * Math.sin(longitude), c],
    ];
    const [x, y, z] = p.map((a, i) => a + u * east[i] + v * north[i]);
    return surface(n, phase, Math.atan2(z, Math.hypot(x, y)), Math.atan2(y, x));
  };
  return cross(minus(at(h, 0), at(-h, 0)), minus(at(0, h), at(0, -h))).map((x) => x / (4 * h * h));
}

describe.each([2, 3])('the eversion of symmetry %d', (n) => {
  it('begins as a round sphere and ends as the same sphere inside out', () => {
    const sides = [-1, 1].map((time) => {
      const signs = new Set<number>();
      for (const latitude of [-1.3, -0.4, 0, 0.9, 1.5])
        for (const longitude of [0, 1, 2.7, 5]) {
          const at = surface(n, phaseAt(time), latitude, longitude);
          expect(size(at)).toBeCloseTo((2 / 3) ** (1 / n), 9);
          const outwards = normal(n, time, latitude, longitude).reduce(
            (sum, x, i) => sum + x * at[i],
            0,
          );
          signs.add(Math.sign(outwards));
        }
      expect(signs.size).toBe(1);
      return [...signs][0];
    });
    expect(sides[1]).toBe(-sides[0]);
  });

  it('is never creased or torn on the way', () => {
    let least = Infinity;
    for (const time of times)
      for (let i = 1; i < 24; i++)
        for (let j = 0; j < 24; j++) {
          const [latitude, longitude] = [(i / 24 - 0.5) * Math.PI, (2 * Math.PI * j) / 24];
          least = Math.min(least, size(normal(n, time, latitude, longitude)));
        }
    expect(least).toBeGreaterThan(0.01);
  });

  it('moves without a jump, also from stage to stage and at the poles', () => {
    for (let i = 0; i < 2000; i++) {
      const [a, b] = [i / 1000 - 1, (i + 1) / 1000 - 1].map(phaseAt);
      for (const latitude of [-1.5707, -0.8, 0.1, 1.2, 1.5707])
        for (const longitude of [0.3, 2, 4.4]) {
          const moved = size(
            minus(surface(n, a, latitude, longitude), surface(n, b, latitude, longitude)),
          );
          expect(moved).toBeLessThan(0.12);
        }
    }
  });
});

describe('the halfway model', () => {
  it('has a point through which the surface passes four times', () => {
    // From the paper: h = 1 at the longitudes ± pi/2 and h = -1 at 0 and pi, where h = 2 sin / cos^2.
    const latitude = Math.asin((Math.sqrt(1 + 1) - 1) / 1);
    expect((2 * Math.sin(latitude)) / Math.cos(latitude) ** 2).toBeCloseTo(1, 9);
    const four = [
      [latitude, Math.PI / 2],
      [latitude, -Math.PI / 2],
      [-latitude, 0],
      [-latitude, Math.PI],
    ].map(([a, b]) => surface(2, phaseAt(0), a, b));
    for (const point of four) expect(size(minus(point, four[0]))).toBeLessThan(1e-9);
  });

  it('has no side that is the outer one: a quarter turn swaps the two', () => {
    // Turned by a quarter about the axis and put upside down, latitude for minus latitude, it is itself.
    for (const [a, b] of [
      [0.3, 0.7],
      [1.1, 2.9],
      [-0.6, 4],
    ]) {
      const [x, y, z] = surface(2, phaseAt(0), a, b);
      const other = surface(2, phaseAt(0), -a, b + Math.PI / 2);
      expect(Math.hypot(...other.slice(0, 2))).toBeCloseTo(Math.hypot(x, y), 9);
      expect(other[2]).toBeCloseTo(z, 9);
    }
  });
});
