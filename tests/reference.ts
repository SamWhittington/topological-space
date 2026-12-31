import type { Cell } from '../src/maths/cell';
import {
  add,
  apply,
  asn,
  cn,
  type Curvature,
  distance,
  dot,
  form,
  type Mat,
  ORIGIN,
  scale,
  sn,
  type Vec,
} from '../src/maths/geometry';
import { beamAt } from '../src/maths/pose';
import { SIDES, type Tetrahedron } from '../src/maths/tetrahedra';

/** A room as this program knows it: its walls with their glueings and what lies behind, and what stands in it. */
interface Place {
  walls: { plane: Vec; glue: Mat; behind: number }[];
  things: { kind: string; distance(p: Vec): number }[];
}

export interface Seen {
  kind: string;
  distance: number;
  /** How near the ray came to something that it then missed. */
  graze: number;
}

/**
 * Another way to follow a ray through glued rooms, to hold the shader against: it creeps forward by the
 * distance to the nearest thing, in 64 bits, and uses none of the shader's closed formulas.
 */
export function creep(k: Curvature, places: Place[], p: Vec, d: Vec, far: number, room = 0): Seen {
  let [gone, graze, last] = [0, Infinity, Infinity];
  while (gone < far) {
    const { walls, things } = places[room];
    const distances = things.map((thing) => thing.distance(p));
    const near = Math.min(...distances);
    if (near < 1e-7) return { kind: things[distances.indexOf(near)].kind, distance: gone, graze };
    if (near > last) graze = Math.min(graze, last);
    last = near;
    const toWall = Math.min(...walls.map(({ plane }) => asn(k, Math.max(0, -dot(plane, p)))));
    const step = Math.min(near, toWall + 1e-6);
    [p, d] = [
      add(scale(p, cn(k, step)), d, sn(k, step)),
      add(scale(d, cn(k, step)), p, -k * sn(k, step)),
    ];
    gone += step;
    const out = walls.find(({ plane }) => dot(plane, p) > 0);
    if (out) {
      [p, d, room, last] = [apply(out.glue, p), apply(out.glue, d), out.behind, Infinity];
    }
    if (k) p = scale(p, 1 / Math.sqrt(k * form(k, p, p)));
    d = add(d, p, -k * form(k, d, p));
    d = scale(d, 1 / Math.sqrt(form(k, d, d)));
  }
  return { kind: 'nothing', distance: far, graze: Math.min(graze, last) };
}

/** A closed universe with its lamp and beams. */
export const cellPlace = ({ k, faces, edges }: Cell, lamp: number, beam: number): Place[] => [
  {
    walls: faces.map((f) => ({ ...f, behind: 0 })),
    things: [
      { kind: 'lamp', distance: (p) => distance(k, p, ORIGIN) - lamp },
      ...edges.map(({ faces: [i, j], product }) => ({
        kind: 'beam',
        distance: (p: Vec) =>
          beamAt(k, faces[i].plane, faces[j].plane, product, 0)(p).distance - beam,
      })),
    ],
  },
];

/** The figure-eight knot with a filling: tubes of this radius round the core, and beams. */
export const knotPlaces = (both: Tetrahedron[], radius: number, beam: number): Place[] =>
  both.map(({ planes, glue, tubes }, t) => ({
    walls: SIDES.map((i) => ({ plane: planes[i], glue: glue[i], behind: 1 - t })),
    things: [
      ...tubes.map(({ ends: [a, b] }) => ({
        kind: 'pillar',
        distance: (p: Vec) => Math.acosh(Math.sqrt(Math.max(1, dot(a, p) * dot(b, p)))) - radius,
      })),
      ...SIDES.flatMap((i) =>
        SIDES.filter((j) => j > i).map((j) => ({
          kind: 'beam',
          distance: (p: Vec) =>
            beamAt(-1, planes[i], planes[j], form(-1, planes[i], planes[j]), 0)(p).distance - beam,
        })),
      ),
    ],
  }));
/** Directions spread evenly over the sphere, at the place of a pose. */
export const directions = (pose: Mat, n: number): Vec[] =>
  Array.from({ length: n }, (_, i) => {
    const z = 1 - (2 * i + 1) / n;
    const [s, a] = [Math.sqrt(1 - z * z), Math.PI * (3 - Math.sqrt(5)) * i];
    return apply(pose, [s * Math.cos(a), s * Math.sin(a), z, 0]);
  });
