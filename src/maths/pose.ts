/** A pose is the isometry that takes the frame at the origin to that of a traveller. */
import type { Cell } from './cell';
import {
  add,
  asn,
  cn,
  type Curvature,
  dot,
  form,
  type Mat,
  multiply,
  rotation,
  scale,
  sn,
  straighten,
  translation,
  type Vec,
} from './geometry';

export const place = (pose: Mat): Vec => [pose[0][3], pose[1][3], pose[2][3], pose[3][3]];

/** Carried back into the cell, wherever it has got to. */
export function wrap({ faces }: Cell, pose: Mat): Mat {
  for (let left = 0; left < 100; left++) {
    const out = faces.find(({ plane }) => dot(plane, place(pose)) > 1e-12);
    if (!out) break;
    pose = multiply(out.glue, pose);
  }
  return pose;
}

/** Something in the way: how far off it is, a vector that points away from it, and how near one may come. */
export interface Obstacle {
  away: Vec;
  distance: number;
  least: number;
}

/** Pushed clear of what stands in the way, one thing after another, so that a craft slides along it. */
export function clear(k: Curvature, pose: Mat, obstacles: ((p: Vec) => Obstacle)[]): Mat {
  for (const obstacle of obstacles) {
    const p = place(pose);
    const { away, distance, least } = obstacle(p);
    const tangent = add(away, p, -k * form(k, away, p));
    const size = Math.sqrt(form(k, tangent, tangent));
    if (distance >= least || size < 1e-9) continue;
    const way = least - distance;
    const at = add(scale(p, cn(k, way)), tangent, sn(k, way) / size);
    pose = straighten(k, pose.map((row, i) => [row[0], row[1], row[2], at[i]]) as unknown as Mat);
  }
  return pose;
}

/** The line where two walls meet, whose planes have this product, as something to keep clear of. */
export const beamAt =
  (k: Curvature, e: Vec, f: Vec, product: number, least: number) =>
  (p: Vec): Obstacle => {
    const [a, b] = [dot(e, p), dot(f, p)];
    const square = (a * a + b * b - 2 * product * a * b) / (1 - product ** 2);
    const [x, y, z, w] = add(scale(e, a - product * b), f, b - product * a);
    return { away: [x, y, z, k * w], distance: asn(k, Math.sqrt(Math.max(square, 0))), least };
  };

/** The pose by six numbers for an address: the way from the origin, and the turn. */
export function toNumbers(k: Curvature, pose: Mat): number[] {
  const [x, y, z, w] = place(pose);
  const size = Math.hypot(x, y, z);
  const away: Vec = size ? [x / size, y / size, z / size, 0] : [1, 0, 0, 0];
  const far = k > 0 ? Math.atan2(size, w) : asn(k, size);
  const turned = multiply(translation(k, away, -far), pose);
  const cos = Math.min(1, Math.max(-1, (turned[0][0] + turned[1][1] + turned[2][2] - 1) / 2));
  const angle = Math.acos(cos);
  const axis = [
    turned[2][1] - turned[1][2],
    turned[0][2] - turned[2][0],
    turned[1][0] - turned[0][1],
  ];
  const sine = Math.hypot(...axis) || 1;
  return [
    ...[x, y, z].map((c) => (size ? (c / size) * far : 0)),
    ...axis.map((c) => (c / sine) * angle),
  ];
}

export function fromNumbers(k: Curvature, numbers: number[]): Mat {
  const [move, turn] = [numbers.slice(0, 3), numbers.slice(3, 6)].map((v) => {
    const size = Math.hypot(...v);
    return {
      size,
      along: (size ? [...v.map((c) => c / size), 0] : [1, 0, 0, 0]) as unknown as Vec,
    };
  });
  return multiply(translation(k, move.along, move.size), rotation(turn.along, turn.size));
}

/** The maps to the frames of the crafts that reach into the cell: your own first. */
export function images({ k, faces }: Cell, size: number, pose: Mat, most: number): Mat[] {
  const found = [pose];
  const known = (g: Mat) =>
    found.some((f) => f.every((row, i) => row.every((x, j) => Math.abs(x - g[i][j]) < 1e-6)));
  for (const image of found)
    for (const { plane, glue } of faces) {
      if (found.length === most) return found;
      if (dot(plane, place(image)) < -sn(k, size)) continue;
      const next = multiply(glue, image);
      const inside = faces.every((f) => dot(f.plane, place(next)) < sn(k, size) * 1.01);
      if (inside && !known(next)) found.push(next);
    }
  return found;
}
