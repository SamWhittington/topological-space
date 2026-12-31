/** Round things, met by a ray, and the share of a pixel that they cover. */
import { float, If, max, min, select, sqrt } from 'three/tsl';
import type { Curvature } from '../maths/geometry';
import { entry, type Float, nearest, reaches, type Square } from './nodes';

interface Ray {
  /** The width of a pixel at T. */
  width(T: Float): Float;
  /** Where the ray begins, and the variables for where it ends as yet and how far that covers the pixel. */
  from: Float;
  T: Float;
  cover: Float;
}

/**
 * Holds the box of a pixel against a round thing whose edge is at `radius`, in a measure that is `finer`
 * than length, and calls `met` if the ray ends there.
 */
export function rounds(k: Curvature, { width, from, T, cover }: Ray) {
  return (square: Square, radius: number, met: () => void, finer?: Float) => {
    const near = nearest(k, square);
    const at = near.T.toVar();
    const miss = sqrt(max(near.square, 0)).toVar();
    // Where the ray goes in, if it does: its nearest point may be infinitely far off, in a cusp.
    const edge = select(
      reaches(k, square, float(radius)),
      entry(k, square, float(radius ** 2)),
      at,
    ).toVar();
    const wide = (finer ? width(edge).mul(finer) : width(edge)).toVar();
    const [low, high] = [miss.sub(wide.mul(0.5)).toVar(), miss.add(wide.mul(0.5)).toVar()];
    const full = high.lessThan(radius).toVar();
    const share = select(full, 1, min(high, radius).sub(max(low, -radius)).div(wide)).toVar();
    // A thing that covers only part of the pixel is met where the ray is nearest.
    const hit = select(full, edge, at).toVar();
    If(min(at, hit).greaterThan(from).and(hit.lessThan(T)).and(share.greaterThan(0.004)), () => {
      T.assign(hit);
      cover.assign(share);
      met();
    });
  };
}
