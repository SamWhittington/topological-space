/** Arcs of geodesics, each with two directions across it that stay the same all along. */
import { add, type Curvature, distance, form, scale, sn, cn, unit, type Vec } from './geometry';

export interface Arc {
  /** Where it begins, its direction there, and two directions across. */
  from: Vec;
  along: Vec;
  across: [Vec, Vec];
  length: number;
}

/** Two unit vectors at right angles to a point, to a direction there, and to one another. */
function across(k: Curvature, from: Vec, along: Vec): [Vec, Vec] {
  const found: Vec[] = [];
  const axes: Vec[] = [
    [1, 0, 0, 0],
    [0, 1, 0, 0],
    [0, 0, 1, 0],
  ];
  // Beginning with the axis that lies least along the arc.
  axes.sort((a, b) => Math.abs(form(0, a, along)) - Math.abs(form(0, b, along)));
  for (const axis of axes) {
    if (found.length === 2) break;
    let v = add(axis, from, -k * form(k, axis, from));
    for (const other of [along, ...found]) v = add(v, other, -form(k, v, other));
    if (form(k, v, v) > 1e-6) found.push(unit(k, v));
  }
  return [found[0], found[1]];
}

/** The arc from a point in a direction. */
export const arcFrom = (k: Curvature, from: Vec, along: Vec, length: number): Arc => ({
  from,
  along,
  across: across(k, from, along),
  length,
});

/** The shortest arc from one point to another. */
export function arcBetween(k: Curvature, from: Vec, to: Vec): Arc {
  const length = distance(k, from, to);
  const along = scale(add(to, from, -cn(k, length)), 1 / sn(k, length));
  return arcFrom(k, from, along, length);
}
