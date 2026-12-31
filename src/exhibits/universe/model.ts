/** The sizes of things in a universe, by the size of its cell. */
import type { Cell } from '../../maths/cell';
import { asn, cn, type Curvature, type Mat, sn, type Vec } from '../../maths/geometry';
import { beamAt, clear, wrap } from '../../maths/pose';

/** So many crafts can reach into the cell at once: yours, and its images behind near walls. */
export const MOST_CRAFTS = 8;

export interface Sizes {
  lamp: number;
  beam: number;
  craft: number;
  /** Extinction per unit of length. */
  haze: number;
  /** Light scattered by the haze, and light of the lamps on a surface. */
  glow: number;
  power: number;
  /** How far you can see at first, at most, and through how many cells. */
  start: number;
  far: number;
  steps: number;
}

export function sizesOf({ k, inradius }: Cell): Sizes {
  const beam = 0.045 * inradius;
  // In hyperbolic space beams are soon thinner than a pixel.
  // Round a sphere every ray ends at π, on your own craft; a little more shows it in full light.
  const far = k > 0 ? Math.PI + inradius / 4 : k < 0 ? Math.asinh(1400 * beam) : 18 * inradius;
  return {
    lamp: 0.07 * inradius,
    beam,
    craft: 0.16 * inradius,
    haze: (k > 0 ? 1.3 : 2.6) / far,
    glow: 0.006 * inradius,
    power: 0.55 * inradius ** 2,
    // Round a sphere, what comes into sight at a distance of π is yourself: that is for the visitor to find.
    start: k > 0 ? 0.85 * Math.PI : far,
    far,
    steps: Math.ceil((far / inradius) * 1.2) + 12,
  };
}

/** The number of lamps within a distance, on average over all places: the ball by the volume of the space. */
export function lampsInSight(k: Curvature, volume: number, distance: number): number {
  const ball = k
    ? 2 * Math.PI * k * (distance - sn(k, distance) * cn(k, distance))
    : (4 / 3) * Math.PI * distance ** 3;
  return ball / volume;
}

/** Back in the cell, and with the craft clear of the lamp and the beams. */
export function settle(cell: Cell, { craft, lamp, beam }: Sizes, pose: Mat): Mat {
  const { k, faces, edges } = cell;
  const bulb = ([x, y, z]: Vec) => ({
    away: [x, y, z, 0] as const,
    distance: asn(k, Math.hypot(x, y, z)),
    least: lamp + craft,
  });
  const beams = edges.map(({ faces: [i, j], product }) =>
    beamAt(k, faces[i].plane, faces[j].plane, product, beam + craft * 0.6),
  );
  return wrap(cell, clear(k, pose, [bulb, ...beams]));
}
