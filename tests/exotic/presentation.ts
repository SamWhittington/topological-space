import { acrossCorner, chart, fromLocal, innerRadius, local, nearest } from './charts';
import type { Face, Puncture } from './charts';
import { abs, arg, polar, withAbs } from './complex';
import type { C2 } from './complex';
import { areaOf, glue, halfTwist, toNormal, toRaw, twist } from './gluing';
import { inverse, power, reduce } from './group';
import type { Word } from './group';
import { CUT, relationsOfU, wordOfPath } from './words';

/** Depth used for the paths; the homotopy classes do not depend on it. */
const L = 20;
const TURN = 2 * Math.PI;
/** A point in the middle of a face: the argument of p1, then log|p2| and the argument of p2. */
type Spot = readonly [number, number, number];
/** A path in W so far: its word, and the end point in raw coordinates of a face. */
interface Walk {
  word: Word;
  face: Face;
  p: C2;
}

/** One generator for the crossing of each glued pair or fold, numbered after those of U. */
const JUMPS: readonly Face[] = ['V1', 'H0', 'V2', 'V3', 'H2', 'H3'];
export const RANK = CUT + JUMPS.length;
/** The point of each face at which its generator crosses. */
const BASE: Readonly<Record<string, Spot>> = {
  V1: [0.3, -1, 2.5],
  H0: [0.3, -1, 2.5],
  V2: [0.3, -1, 2.5],
  V3: [0.3, -1, 2.5],
  H2: [0.3, L / 4, 1],
  H3: [0.3, -1, 2.5],
};

/** The point of the tube, at a small radius, over a spot of the face. */
function place(face: Face, [phase, s, angle]: Spot): C2 {
  const [p1, p2] = toRaw(face, [polar(1, phase), polar(Math.exp(s), angle)], L);
  return [withAbs(p1, innerRadius(face, p2)), p2];
}
function spotOf(face: Face, p: C2): Spot {
  const [p1, p2] = toNormal(face, p, L);
  return [arg(p1), Math.log(abs(p2)), arg(p2)];
}
/** The partner of a spot under Stages 1 and 2. */
function partner(face: Face, [phase, s, angle]: Spot): { face: Face; spot: Spot } {
  const y = glue({ face, p: [polar(1, phase), polar(Math.exp(s), angle)], sheet: 1 }, L);
  return { face: y.face, spot: [arg(y.p[0]), Math.log(abs(y.p[1])), arg(y.p[1])] };
}
const mix = (x: number, y: number, t: number): number => x + (y - x) * t;
const line =
  (a: Spot, b: Spot) =>
  (t: number): Spot => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
const inU = (face: Face, path: (t: number) => Spot): Word =>
  wordOfPath((t) => chart(face, place(face, path(t))));

/** On H2: the offset 2a + tau from the fixed curve, with the angle lifted to put it in (0, 1). */
function lift([, s, angle]: Spot): { m: number; angle: number } {
  const m = 2 * areaOf(s, L) + twist(angle);
  return { m: m - Math.floor(m), angle: angle - TURN * Math.floor(m) };
}
/** Whether the generator of this face crosses it the other way at a spot. */
function isBackward(face: Face, spot: Spot): boolean {
  if (face === 'H3') return spot[1] > 0;
  if (face !== 'H2') return face === 'V0' || face === 'H1';
  const { m, angle } = lift(spot);
  return twist(angle) > 1 - m;
}
/** A path in the face, away from the fixed torus, from a spot to the base spot. */
function homeward(face: Face, spot: Spot): (t: number) => Spot {
  const base = BASE[face]!;
  if (face !== 'H2') {
    return line([spot[0], spot[1], spot[2] - TURN * Math.floor(spot[2] / TURN)], base);
  }
  const from = lift(spot);
  return (t) => {
    const angle = mix(from.angle, base[2], Math.min(1, 2 * t));
    const m = mix(from.m, (2 * base[1]) / L, Math.max(0, 2 * t - 1));
    return [mix(spot[0], base[0], t), (L / 2) * (m - twist(angle)), angle];
  };
}
/** The word of the crossing at a spot of a face. */
function crossing(face: Face, spot: Spot): Word {
  const y = partner(face, spot);
  if (isBackward(face, spot)) return inverse(crossing(y.face, y.spot));
  const home = homeward(face, spot);
  const back = (t: number) => partner(face, home(1 - t)).spot;
  return [...inU(face, home), CUT + 1 + JUMPS.indexOf(face), ...inU(y.face, back)];
}

const start = (face: Face, p: C2): Walk => ({ word: [], face, p });
/** Moves in a straight line, in logarithmic corner coordinates, to another point of the corner. */
function slide(w: Walk, to: C2): Walk {
  const at = nearest(w.p[1]);
  const logs = ([p1, p2]: C2) =>
    [p1, local(w.face, at, p2)].flatMap((z) => [Math.log(abs(z)), arg(z)]);
  const [a, b] = [logs(w.p), logs(to)];
  for (const i of [1, 3]) b[i]! -= TURN * Math.round((b[i]! - a[i]!) / TURN);
  const gap = Math.abs(b[1]! - a[1]!) + Math.abs(b[3]! - a[3]!);
  if (gap > 0.05) throw new Error('path does not close');
  const word = wordOfPath((t) => {
    const [r, x, q, y] = a.map((z, i) => mix(z, b[i]!, t)) as [number, number, number, number];
    return chart(w.face, [polar(Math.exp(r), x), fromLocal(w.face, at, polar(Math.exp(q), y))]);
  });
  return { ...w, word: [...w.word, ...word], p: to };
}
/** Moves along a path of spots that starts where the walk stands. */
const along = (w: Walk, path: (t: number) => Spot): Walk => ({
  ...w,
  word: [...w.word, ...inU(w.face, path)],
  p: place(w.face, path(1)),
});
/** Regards the point as one of the other face of its corner. */
const turn = (w: Walk): Walk => ({ ...w, ...acrossCorner(w.face, w.p) });
/** Goes to the small radius over the same spot and crosses the face. */
function cross(w: Walk): Walk {
  const spot = spotOf(w.face, w.p);
  const r = innerRadius(w.face, w.p[1]);
  const approach = wordOfPath((t) =>
    chart(w.face, [withAbs(w.p[0], abs(w.p[0]) ** (1 - t) * r ** t), w.p[1]]),
  );
  const y = partner(w.face, spot);
  const word = [...w.word, ...approach, ...crossing(w.face, spot)];
  return { word, face: y.face, p: place(y.face, y.spot) };
}

/** Crossing a face commutes with moving along a loop in it. */
function loopRelation(face: Face, loop: (t: number) => Spot): Word {
  const jump = CUT + 1 + JUMPS.indexOf(face);
  const { face: other } = partner(face, loop(0));
  const image = inU(other, (t) => partner(face, loop(t)).spot);
  return [...inU(face, loop), jump, ...inverse(image), -jump];
}
/** The relations of a face: the fibre, the loops of its base, and for free folds the square. */
function faceRelations(face: Face): Word[] {
  const base = BASE[face]!;
  const [phase, s, angle] = base;
  const relations = [loopRelation(face, line(base, [phase + TURN, s, angle]))];
  if (face === 'H2') return relations;
  relations.push(loopRelation(face, line(base, [phase, s, angle + TURN])));
  if (face === 'H3') return relations;
  const around = (t: number) => angle + TURN * Math.min(1, Math.max(0, 3 * t - 1));
  const outwards = (t: number) => mix(s, 1, Math.min(1, 3 * t, 3 - 3 * t));
  relations.push(loopRelation(face, (t) => [phase, outwards(t), around(t)]));
  if (face === 'V2' || face === 'V3') {
    relations.push([...crossing(face, base), ...crossing(face, partner(face, base).spot)]);
  }
  return relations;
}
/** The relation of a corner: once around it with fixed arguments. */
function cornerRelation(face: Face, at: Puncture, steps: number): Word {
  const p2 = fromLocal(face, at, polar(1e-3, 0.4));
  const p: C2 = [polar(innerRadius(face, p2), -0.7), p2];
  let w = start(face, p);
  for (let i = 0; i < steps; i++) w = cross(turn(w));
  return slide(w, p).word;
}
/** From H2 at one end of its base through the wall V0 ~ V1 to H2 at the other end. */
function throughWall(w: Walk, s: number): Walk {
  const y = turn(cross(turn(w)));
  const [phase, , angle] = spotOf(y.face, y.p);
  return slide(y, place(y.face, [phase, s, angle]));
}
/** The relation where the wall V0 ~ V1 ends on the twisted part of the fold of H2. */
function twistRelation(): Word {
  const first: Spot = [0.3, 0.2 - L / 2, 2.4];
  const w = cross(throughWall(start('H2', place('H2', first)), L / 2 - 0.2));
  const [phase, s, angle] = spotOf(w.face, w.p);
  const across = along(w, line([phase, s, angle], [phase, -s, angle]));
  return slide(cross(across), place('H2', first)).word;
}

/** The relations of the fundamental group of W = (Y minus T) / iota. */
export function relationsOfW(): Word[] {
  const corners = [
    cornerRelation('V3', 1, 3),
    cornerRelation('V0', 1, 3),
    cornerRelation('H0', 0, 4),
    cornerRelation('H0', 1, 4),
    twistRelation(),
  ];
  return [...relationsOfU(), ...JUMPS.flatMap(faceRelations), ...corners].map(reduce);
}

/** Height above the fixed curve, 2a + tau, at which the loops around the fixed torus run. */
const OFFSET = 0.1;
const PHASE = 0.5;
/** The spot of H2 at a given offset and angle, with constant phase of the coordinate y1. */
function beside(offset: number, angle: number): Spot {
  const s = (L / 2) * (offset - twist(angle));
  return [PHASE - Math.PI * halfTwist(areaOf(s, L)), s, angle];
}
const BASEPOINT = beside(OFFSET, 1);
/** The meridian of T / iota: half a turn about T in W, against the clock in n + i log|y1|. */
export function meridian(): Word {
  const w = start('H2', place('H2', BASEPOINT));
  return reduce(cross(along(w, line(BASEPOINT, [PHASE, -BASEPOINT[1], 1]))).word);
}
/** The loop t1: once around the circle fibre. */
export function fibreLoop(): Word {
  return reduce(inU('H2', line(BASEPOINT, [PHASE + TURN, BASEPOINT[1], 1])));
}
/** The loop t2: along the fixed curve, class (-1, 2), beside T. */
export function curveLoop(): Word {
  const near = 1e-3;
  const run = (offset: number, from: number, to: number) => (t: number) =>
    beside(offset, mix(from, to, t));
  // along H2 until the wall V0 ~ V1, which is met inside the second passage of the twist
  let exit = 2 + TURN;
  while (beside(OFFSET, exit)[1] > 0.1 - L / 2) exit += 1e-4;
  let w = along(start('H2', place('H2', BASEPOINT)), run(OFFSET, 1, exit));
  w = throughWall(w, beside(OFFSET, exit)[1] + L);
  w = along(w, run(OFFSET + 2, exit, 2 * TURN - 1));
  w = along(w, line(beside(OFFSET + 2, 2 * TURN - 1), [PHASE, near, 2 * TURN - near]));
  // around the unit circle of H3, just inside it
  w = turn(cross(turn(w)));
  const inner = spotOf('H3', w.p);
  const [phase, s, angle] = inner;
  w = along(slide(w, place('H3', inner)), line(inner, [phase, -0.2, 1]));
  w = along(w, line([phase, -0.2, 1], [phase, -0.2, TURN - 1]));
  w = along(w, line([phase, -0.2, TURN - 1], [phase, s, TURN - angle]));
  // back into H2, just above angle 0
  w = turn(cross(turn(w)));
  const outer = spotOf('H2', w.p);
  return reduce(along(slide(w, place('H2', outer)), line(outer, BASEPOINT)).word);
}

/** An integer matrix [[A00, A01], [A10, A11]]. */
export type Matrix = readonly [readonly [number, number], readonly [number, number]];
/** The relations of the fundamental group of the filling X_A. */
export function relationsOfFilling([[, a01], [, a11]]: Matrix): Word[] {
  return [...relationsOfW(), reduce([...power(curveLoop(), a01), ...power(meridian(), a11)])];
}
