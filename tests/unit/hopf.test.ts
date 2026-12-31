import { describe, expect, it } from 'vitest';
import { base, type Fibre, linking, onFibre, project } from '../../src/exhibits/hopf/model';

const FIBRES: Fibre[] = [
  { latitude: 0.7, longitude: 0.4 },
  { latitude: 1.6, longitude: 2.9 },
  { latitude: 2.3, longitude: 5.1 },
];
const curve = (f: Fibre, p: number, q: number) => (t: number) => project(onFibre(f, p, q, t));

describe('the Hopf fibration', () => {
  it('stands for a point of the sphere with every fibre', () => {
    for (const fibre of FIBRES)
      for (const t of [0, 1, 2.5, 4]) {
        const { latitude, longitude } = fibre;
        const point = [
          Math.sin(latitude) * Math.cos(longitude),
          Math.sin(latitude) * Math.sin(longitude),
          Math.cos(latitude),
        ];
        base(onFibre(fibre, 1, 1, t)).forEach((x, i) => expect(x).toBeCloseTo(point[i], 9));
      }
  });

  it('links every fibre with every other exactly once', () => {
    for (const a of FIBRES)
      for (const b of FIBRES)
        if (a !== b) expect(linking(curve(a, 1, 1), curve(b, 1, 1))).toBeCloseTo(1, 2);
  });

  it('links torus knots p q times', () => {
    // Both on tori about the same circles: each winds p times one way and q times the other.
    expect(linking(curve(FIBRES[0], 2, 3), curve(FIBRES[1], 2, 3), 700)).toBeCloseTo(6, 1);
    expect(linking(curve(FIBRES[0], 3, 1), curve(FIBRES[2], 3, 1), 700)).toBeCloseTo(3, 1);
  });

  it('closes every fibre, and only at the end', () => {
    for (const [p, q] of [
      [1, 1],
      [2, 3],
      [2, 5],
    ])
      for (const f of FIBRES) {
        const [start, end] = [onFibre(f, p, q, 0), onFibre(f, p, q, 2 * Math.PI)];
        start.forEach((x, i) => expect(x).toBeCloseTo(end[i], 9));
        for (let t = 0.05; t < 2 * Math.PI - 0.05; t += 0.01)
          expect(Math.hypot(...onFibre(f, p, q, t).map((x, i) => x - start[i]))).toBeGreaterThan(
            0.01,
          );
      }
  });
});
