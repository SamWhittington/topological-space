import { describe, expect, it } from 'vitest';
import { area, mesh, move, octagon, pairings } from '../../src/exhibits/drum/surface';
import { tones } from '../../src/exhibits/drum/tones';

/** Bolza's surface has the octagon with all corners alike: cosh of the distance is cot^2(pi / 8). */
const EVEN = (() => {
  const w = 1 / Math.tan(Math.PI / 8) ** 2;
  return Math.sqrt((w - 1) / (w + 1));
})();

describe('surfaces of genus 2', () => {
  it('close up from an octagon, with the area 4 pi', () => {
    for (const far of [EVEN, 0.9, 0.95]) {
      const corners = octagon(far);
      const { points, triangles, own, size } = mesh(corners, 3);
      const whole = triangles.reduce(
        (sum, [a, b, c]) => sum + area(points[a], points[b], points[c]),
        0,
      );
      expect(whole).toBeCloseTo(4 * Math.PI, 6);
      // Corners - sides + triangles of the closed surface is 2 - 2 * 2.
      const sides = new Set(
        triangles.flatMap(([a, b, c]) =>
          [
            [a, b],
            [b, c],
            [c, a],
          ].map((s) =>
            s
              .map((p) => own[p])
              .sort((x, y) => x - y)
              .join(),
          ),
        ),
      );
      expect(size - sides.size + triangles.length).toBe(-2);
      // Each motion takes a side to the opposite one.
      pairings(corners).forEach((by, i) => {
        const [a, b] = [corners[(i + 4) % 8], corners[(i + 5) % 8]];
        const [p, q] = [move(by, a), move(by, b)];
        expect(
          Math.hypot(p[0] - corners[(i + 1) % 8][0], p[1] - corners[(i + 1) % 8][1]),
        ).toBeLessThan(1e-9);
        expect(Math.hypot(q[0] - corners[i][0], q[1] - corners[i][1])).toBeLessThan(1e-9);
      });
    }
    expect(octagon(EVEN)[1][0]).toBeCloseTo(EVEN * Math.SQRT1_2, 9);
  });

  it('have the tones that are known for the surface of Bolza', () => {
    // Strohmaier and Uski: the values, and how often each occurs.
    const known = [
      [3.8388873, 3],
      [5.3536013, 4],
      [8.2495548, 2],
      [14.7262168, 4],
      [15.0489161, 3],
    ].flatMap(([value, times]) => Array.from({ length: times }, () => value));
    const { values } = tones(mesh(octagon(EVEN), 5), 20);
    expect(values[0]).toBeLessThan(1e-9);
    known.forEach((value, i) => expect(values[i + 1] / value, `${i}`).toBeCloseTo(1, 1.7));
  });

  it('have a lower first tone the farther they are drawn out', () => {
    // Two grids agree on it, so it is not the grid that is heard.
    const [first, second, third] = [EVEN, 0.93, 0.978].map((far) => {
      const [coarse, fine] = [3, 4].map((n) => tones(mesh(octagon(far), n), 4).values[1]);
      expect(coarse / fine).toBeCloseTo(1, 1);
      return fine;
    });
    expect(second).toBeLessThan(0.6 * first);
    expect(third).toBeLessThan(0.7 * second);
  });
});
