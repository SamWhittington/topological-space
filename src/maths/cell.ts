/**
 * A closed manifold as a cell with its faces glued in pairs: the points that are nearer to the origin
 * than to any of its images under the group. Everything is found from generators of the group.
 */
import {
  add,
  apply,
  cn,
  type Curvature,
  distance,
  dot,
  form,
  IDENTITY,
  invert,
  type Mat,
  multiply,
  ORIGIN,
  scale,
  sn,
  unit,
  type Vec,
} from './geometry';

export interface Face {
  plane: Vec;
  /** Takes what has left through this face back into the cell. */
  glue: Mat;
}

export interface Edge {
  ends: [Vec, Vec];
  /** The two faces that meet in it, and the product of their planes: minus the cosine of the angle. */
  faces: [number, number];
  product: number;
}

export interface Cell {
  k: Curvature;
  faces: Face[];
  edges: Edge[];
  /** Distances from the origin to the nearest face and to the farthest corner. */
  inradius: number;
  circumradius: number;
}

/** Points on a plane this far outside another still count as inside, so that planes may only touch. */
const TOUCH = 1e-9;

const name = (g: Mat) => g.map((row) => row.map((x) => Math.round(x * 1e4)).join()).join();

/** The products of the generators, found step by step, that move the origin by at most `reach`. */
export function elements(k: Curvature, generators: Mat[], reach: number): Mat[] {
  const found = new Map([[name(IDENTITY), IDENTITY]]);
  // A map goes on to the entries that are added to it on the way.
  for (const g of found.values())
    for (const h of generators) {
      const next = multiply(g, h);
      if (distance(k, ORIGIN, apply(next, ORIGIN)) > reach + TOUCH) continue;
      const key = name(next);
      if (!found.has(key)) found.set(key, next);
    }
  return [...found.values()];
}

/** The plane halfway between the origin and p. */
function bisector(k: Curvature, p: Vec): Vec {
  const half = distance(k, ORIGIN, p) / 2;
  const [x, y, z] = p;
  const v = scale([x, y, z, 0], cn(k, half) / Math.hypot(x, y, z));
  return [v[0], v[1], v[2], -sn(k, half)];
}

/** A corner of a polygon, and the plane that cuts off the side that begins there. */
interface Corner {
  at: Vec;
  side: number;
}

/** The part of a polygon inside a plane. A corner on the plane stays, and is not doubled. */
function clip(polygon: Corner[], plane: Vec, side: number): Corner[] {
  return polygon.flatMap((corner, i) => {
    const next = polygon[(i + 1) % polygon.length];
    const [a, b] = [dot(plane, corner.at), dot(plane, next.at)];
    const cut = () => add(scale(corner.at, b / (b - a)), next.at, -a / (b - a));
    if (a > TOUCH) return b < -TOUCH ? [{ at: cut(), side: corner.side }] : [];
    if (b <= TOUCH) return [corner];
    return a < -TOUCH ? [corner, { at: cut(), side }] : [{ at: corner.at, side }];
  });
}

/** The face that lies on plane i, in the projection w = 1; empty where the plane only touches. */
function face(planes: Vec[], i: number): Corner[] {
  const [a, b, c, d] = planes[i];
  const foot = scale([a, b, c, 0], -d / (a * a + b * b + c * c));
  const u = unit(0, Math.abs(a) > Math.abs(b) ? [-c, 0, a, 0] : [0, c, -b, 0]);
  const v = unit(0, [b * u[2] - c * u[1], c * u[0] - a * u[2], a * u[1] - b * u[0], 0]);
  const far = 100;
  let polygon: Corner[] = [
    [far, far],
    [-far, far],
    [-far, -far],
    [far, -far],
  ].map(([s, t]) => ({ at: add(add(add(ORIGIN, foot), u, s), v, t), side: -1 }));
  for (let j = 0; j < planes.length && polygon.length; j++)
    if (j !== i) polygon = clip(polygon, planes[j], j);
  const middle = polygon.reduce((sum, corner) => add(sum, corner.at, 1 / polygon.length), [
    0, 0, 0, 0,
  ] as Vec);
  return planes.every((plane, j) => j === i || dot(plane, middle) < -1e-6) ? polygon : [];
}

/** From the projection back to the space. */
const lift = (k: Curvature, p: Vec) => (k ? scale(p, 1 / Math.sqrt(k * form(k, p, p))) : p);

export function cellOf(k: Curvature, generators: Mat[]): Cell {
  const both = generators.flatMap((g) => [g, invert(k, g)]);
  let reach = 2 * Math.max(...both.map((g) => distance(k, ORIGIN, apply(g, ORIGIN))));
  for (;;) {
    const group = elements(k, both, reach).slice(1);
    const planes = group.map((g) => bisector(k, apply(g, ORIGIN)));
    const polygons = planes.map((_, i) => face(planes, i));
    const corners = polygons.flatMap((polygon) => polygon.map(({ at }) => lift(k, at)));
    const circumradius = Math.max(...corners.map((p) => distance(k, ORIGIN, p)));
    // An image beyond twice the farthest corner cannot cut the cell.
    if (reach < Math.min(2 * circumradius, k > 0 ? Math.PI : Infinity)) {
      reach = 2 * circumradius;
      continue;
    }
    const used = planes.flatMap((_, i) => (polygons[i].length ? [i] : []));
    const faces = used.map((i) => ({ plane: planes[i], glue: invert(k, group[i]) }));
    const edges = used.flatMap((i) =>
      polygons[i].flatMap(({ at, side }, s): Edge[] => {
        if (side < i) return [];
        const next = polygons[i][(s + 1) % polygons[i].length].at;
        return [
          {
            ends: [lift(k, at), lift(k, next)],
            faces: [used.indexOf(i), used.indexOf(side)],
            product: form(k, planes[i], planes[side]),
          },
        ];
      }),
    );
    const inradius = Math.min(...group.map((g) => distance(k, ORIGIN, apply(g, ORIGIN)))) / 2;
    return { k, faces, edges, inradius, circumradius };
  }
}

/** For each face the number of its pair: the face that it is glued to has the same. */
export function pairs({ faces }: Cell): number[] {
  const same = faces.map((f) =>
    faces.findIndex((g) => name(multiply(f.glue, g.glue)) === name(IDENTITY)),
  );
  const firsts = [...new Set(same.map((j, i) => Math.min(i, j)))];
  return same.map((j, i) => firsts.indexOf(Math.min(i, j)));
}
