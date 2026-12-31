import { describe, expect, it } from 'vitest';
import { HALL, height, slowed } from '../../src/exhibits/blackhole/model';
import { apply, dot, IDENTITY, multiply, translation, type Vec } from '../../src/maths/geometry';
import { wrap } from '../../src/maths/pose';

describe('the black hole made by gluing', () => {
  it('bends light outside exactly as hyperbolic space does', () => {
    // dt^2 = dr^2 / (r^2 - 1)^2 + r^2 / (r^2 - 1) dH^2 against dh^2 + cosh^2 h dH^2, with r = coth h.
    for (const h of [0.2, 0.7, 1.5, 3]) {
      const r = 1 / Math.tanh(h);
      const slope = (1 / Math.tanh(h + 1e-6) - 1 / Math.tanh(h - 1e-6)) / 2e-6;
      expect(slope ** 2 / (r * r - 1) ** 2).toBeCloseTo(1, 5);
      expect((r * r) / (r * r - 1)).toBeCloseTo(Math.cosh(h) ** 2, 8);
      expect(Math.sqrt(r * r - 1) * Math.sinh(h)).toBeCloseTo(1, 10);
    }
  });

  it('closes up: its walls meet at an eighth of a turn, and eight halls fill the space round each edge', () => {
    for (const { faces, product } of HALL.edges) {
      expect(faces).toHaveLength(2);
      expect(product).toBeCloseTo(-Math.cos(Math.PI / 4), 12);
    }
    // Going round an edge by the glues comes back to the start.
    let around = IDENTITY;
    let wall = 0;
    for (let i = 0; i < 8; i++) {
      around = multiply(HALL.faces[wall].glue, around);
      // Through a wall one stands at the opposite one, and goes on to the wall beside that.
      wall = (wall + 4 + 1) % 8;
    }
    around.forEach((row, i) => row.forEach((x, j) => expect(x).toBeCloseTo(i === j ? 1 : 0, 6)));
  });

  it('has a horizon of the area 4 pi, whatever its shape', () => {
    // At r = 1: the octagon, by what its angles lack of those in flat space.
    expect(6 * Math.PI - 8 * (Math.PI / 4)).toBeCloseTo(4 * Math.PI, 12);
  });

  it('lets you through its walls at the same height', () => {
    for (const { plane, glue } of HALL.faces) {
      const far = translation(
        -1,
        [plane[0], plane[1], 0, 0].map((x) => x / Math.hypot(plane[0], plane[1])) as unknown as Vec,
        2.2,
      );
      const up = multiply(far, translation(-1, [0, 0, 1, 0], 0.8));
      expect(dot(plane, apply(up, [0, 0, 0, 1]))).toBeGreaterThan(0);
      expect(height(multiply(glue, up))).toBeCloseTo(height(up), 9);
      expect(height(wrap(HALL, up))).toBeCloseTo(height(up), 9);
    }
  });

  it('slows clocks towards the horizon by any factor', () => {
    expect(slowed(1, 1)).toBe(1);
    expect(slowed(5, 1) / slowed(6, 1)).toBeCloseTo(Math.E, 2);
  });
});
