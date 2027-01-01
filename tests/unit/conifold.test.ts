import { expect, it } from 'vitest';
import { radii, shapeAt, slice } from '../../src/exhibits/conifold/model';

it('the slices solve the equation of the conifold, and circles in them have the radii of the spheres', () => {
  for (const dial of [-1, -0.5, -0.1, 0])
    for (const t of [-1.3, -0.4, 0.2, 0.9])
      for (const angle of [0.3, 2, 4.4]) {
        const shape = shapeAt(dial);
        const e = shape.three ** 2;
        const [x1, x2, y3] = slice('three', shape, t, angle);
        // z = (x1, x2, i y3, 0), and z = (x1, i y2, i y3, 0).
        expect(x1 ** 2 + x2 ** 2 - y3 ** 2).toBeCloseTo(e, 12);
        const [a1, b2, b3] = slice('two', shape, t, angle);
        expect(a1 ** 2 - b2 ** 2 - b3 ** 2).toBeCloseTo(e, 12);
        expect(Math.hypot(x1, x2)).toBeCloseTo(radii(shape, t).three, 12);
        expect(Math.hypot(b2, b3)).toBeCloseTo(radii(shape, t).two, 12);
      }
});

it('a general point has the radii that the slices show', () => {
  // x on a 3-sphere, y at right angles to it: then the sum of (x + i y)^2 is real and equal to e.
  const [e, t] = [0.49, 0.8];
  const r = Math.hypot(Math.sqrt(e), t);
  const x = [0.5, -0.5, 0.1, 0.7];
  const size = Math.hypot(...x);
  const unit = x.map((c) => c / size);
  const any = [0.2, 0.9, -0.3, 0.1];
  const along = any.reduce((s, c, i) => s + c * unit[i], 0);
  const side = any.map((c, i) => c - along * unit[i]);
  const y = side.map((c) => (t * c) / Math.hypot(...side));
  const X = unit.map((c) => c * r);
  expect(X.reduce((s, c, i) => s + c * c - y[i] ** 2, 0)).toBeCloseTo(e, 12);
  expect(X.reduce((s, c, i) => s + 2 * c * y[i], 0)).toBeCloseTo(0, 12);
});

it('one sphere closes as the other opens, and never are both open', () => {
  expect(shapeAt(-0.7)).toEqual({ three: 0.7, two: 0 });
  expect(shapeAt(0)).toEqual({ three: 0, two: 0 });
  expect(shapeAt(0.7)).toEqual({ three: 0, two: 0.7 });
  // Far out nothing changes.
  const [one, other] = [radii(shapeAt(-0.5), 50), radii(shapeAt(0.5), 50)];
  expect(one.three / other.three).toBeCloseTo(1, 3);
  expect(one.two / other.two).toBeCloseTo(1, 3);
});
