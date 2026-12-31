/**
 * Another way to follow a ray through a cell, to hold the shader against: it creeps forward by the
 * distance to the nearest thing, in 64 bits, and uses none of the shader's closed formulas.
 */
import type { Cell } from '../src/maths/cell';
import {
  add,
  apply,
  asn,
  cn,
  distance,
  dot,
  form,
  ORIGIN,
  scale,
  sn,
  type Vec,
} from '../src/maths/geometry';
import type { Mat } from '../src/maths/geometry';

export interface Seen {
  kind: 'lamp' | 'beam' | 'nothing';
  distance: number;
  /** How near the ray came to something that it then missed. */
  graze: number;
}

export function creep(cell: Cell, lamp: number, beam: number, p: Vec, d: Vec, far: number): Seen {
  const { k, faces, edges } = cell;
  let [gone, graze, last] = [0, Infinity, Infinity];
  while (gone < far) {
    const toLamp = distance(k, p, ORIGIN) - lamp;
    const toBeam =
      Math.min(
        ...edges.map(({ faces: [i, j], product }) => {
          const [a, b] = [dot(faces[i].plane, p), dot(faces[j].plane, p)];
          return asn(
            k,
            Math.sqrt(Math.max(0, (a * a + b * b - 2 * product * a * b) / (1 - product ** 2))),
          );
        }),
      ) - beam;
    const near = Math.min(toLamp, toBeam);
    if (near < 1e-7) return { kind: toLamp < toBeam ? 'lamp' : 'beam', distance: gone, graze };
    if (near > last) graze = Math.min(graze, last);
    last = near;
    const toWall = Math.min(...faces.map(({ plane }) => asn(k, Math.max(0, -dot(plane, p)))));
    const step = Math.min(near, toWall + 1e-6);
    [p, d] = [
      add(scale(p, cn(k, step)), d, sn(k, step)),
      add(scale(d, cn(k, step)), p, -k * sn(k, step)),
    ];
    gone += step;
    for (const { plane, glue } of faces)
      if (dot(plane, p) > 0) {
        [p, d] = [apply(glue, p), apply(glue, d)];
        last = Infinity;
      }
    if (k) p = scale(p, 1 / Math.sqrt(k * form(k, p, p)));
    d = add(d, p, -k * form(k, d, p));
    d = scale(d, 1 / Math.sqrt(form(k, d, d)));
  }
  return { kind: 'nothing', distance: far, graze: Math.min(graze, last) };
}

/** Directions spread evenly over the sphere, at the place of a pose. */
export const directions = (pose: Mat, n: number): Vec[] =>
  Array.from({ length: n }, (_, i) => {
    const z = 1 - (2 * i + 1) / n;
    const [s, a] = [Math.sqrt(1 - z * z), Math.PI * (3 - Math.sqrt(5)) * i];
    return apply(pose, [s * Math.cos(a), s * Math.sin(a), z, 0]);
  });
