import {
  acrossCorner,
  beta,
  fromLocal,
  FACES,
  lambda,
  PUNCTURES,
  step,
  tau0,
  tauInf,
} from './charts';
import type { Face, Puncture } from './charts';
import { abs, arg, conj, div, inv, mul, polar, re, scale, sub } from './complex';
import type { C, C2 } from './complex';

/** The copy of the middle piece: M+ or M-. */
export type Sheet = 1 | -1;
/** A point of a middle piece, given in the tube of a face. */
export interface TubePoint {
  face: Face;
  p: C2;
  sheet: Sheet;
}

const ONE = re(1);
/** The function a: odd, increasing, a(s + L) = a(s) + 1. */
export const areaOf = (s: number, L: number): number => s / L;
/** The twist tau: rises by one while the angle runs from 2 to 14/5. */
export function twist(angle: number): number {
  const turns = Math.floor((angle - 2.8) / (2 * Math.PI)) + 1;
  return turns + step((angle - 2 * Math.PI * turns - 2) / 0.8);
}
/** The half twist alpha: equal to 0 near 0 and to 1/2 near 1/2. */
export function halfTwist(x: number): number {
  const half = Math.floor(2 * x);
  return (half + step((2 * x - half - 0.25) / 0.5)) / 2;
}
/** The turn of the H3 chart: odd, 0 on [-1, 1], -pi/2 from 2 on. */
const turn = (s: number): number => (-Math.sign(s) * Math.PI * step(Math.abs(s) - 1)) / 2;
const ramp = (s: number): number => s * step(s - 4);

/** The function kappa of the charts of H2 and H3. */
function kappa(w: C): C {
  const top = sub(re(1 - beta(1e4 / abs(w) ** 2)), scale(1 - beta(1e4 * abs(w) ** 2), w));
  const near = beta(1e4 * abs(sub(w, ONE)) ** 2) / 2;
  return div(top, sub(ONE, scale(near, sub(ONE, w))));
}
/** The factor p1(raw) / p1(normalised) of a face; w is the raw p2, except on H3. */
function factor(face: Face, w: C, L: number): C {
  if (face[0] === 'V') {
    const other = face === 'V1' ? tauInf : tau0;
    const n = (ramp(-Math.log(abs(lambda(w)))) - ramp(-Math.log(abs(other(w))))) / 4;
    return re(Math.exp(-L / 2 - n));
  }
  if (face === 'H2') return div(re(Math.exp(-3 * L)), kappa(w));
  if (face !== 'H3') return re(Math.exp(-L));
  return mul(scale(Math.exp(-L), kappa(inv(w))), polar(1, -turn(Math.log(abs(w))) / 2));
}
/** From normalised to raw tube coordinates. */
export function toRaw(face: Face, [p1, p2]: C2, L: number): C2 {
  const angle = face === 'H3' ? -turn(Math.log(abs(p2))) : 0;
  return [mul(p1, factor(face, p2, L)), mul(p2, polar(1, angle))];
}
/** From raw to normalised tube coordinates. */
export function toNormal(face: Face, [p1, p2]: C2, L: number): C2 {
  const w = face === 'H3' ? mul(p2, polar(1, turn(Math.log(abs(p2))))) : p2;
  return [div(p1, factor(face, w, L)), w];
}

/**
 * The fold of H2: a reflection of log|p2|, twisted by tau and alpha. Partners differ by a period;
 * the one returned is the mirror image where tau is constant, and has |log|p2|| <= L/2 elsewhere.
 */
function foldH2([p1, p2]: C2, L: number): C2 {
  const angle = arg(p2);
  const a = areaOf(Math.log(abs(p2)), L);
  const t = twist(angle);
  const image = -a - t;
  const j = Number.isInteger(t) ? t : -Math.round(image);
  const phase = -Math.PI * (halfTwist(image) - halfTwist(a)) + Math.PI * j;
  return [mul(polar(1, phase), inv(conj(p1))), polar(Math.exp((image + j) * L), angle)];
}
const minusInverse = (z: C): C => scale(-1, inv(z));

/** Stages 1 and 2: the partner of a point, in normalised coordinates. */
export function glue({ face, p, sheet }: TubePoint, L: number): TubePoint {
  const [p1, p2] = p;
  const other = -sheet as Sheet;
  switch (face) {
    case 'H0':
      return { face: 'H1', p: [minusInverse(conj(p1)), conj(p2)], sheet: other };
    case 'H1':
      return { face: 'H0', p: [minusInverse(conj(p1)), conj(p2)], sheet: other };
    case 'V1':
      return { face: 'V0', p: [minusInverse(p1), sub(ONE, inv(p2))], sheet };
    case 'V0':
      return { face: 'V1', p: [minusInverse(p1), inv(sub(ONE, p2))], sheet };
    case 'H2':
      return { face, p: foldH2(p, L), sheet: other };
    case 'H3':
      return { face, p: [inv(conj(p1)), inv(conj(p2))], sheet: other };
    default:
      return { face, p: [minusInverse(conj(p1)), sub(ONE, conj(p2))], sheet: other };
  }
}

/** Stage 3: the end piece and the point kappa on it, for a raw point in one of the six sectors. */
export function endPiece(x: TubePoint, L: number): { end: string; kappa: C2 } | undefined {
  const [p1, p2] = x.p;
  const partner = acrossCorner(x.face, x.p).face;
  const eps = Math.exp((-2 * L) / 3);
  const E = Math.exp(-L);
  const at = (end: string, sheet: Sheet, k1: C, k2: C) => ({
    end: `${end}${sheet > 0 ? '+' : '-'}`,
    kappa: [scale(1 / eps, k1), scale(1 / eps, k2)] as C2,
  });
  const other = -x.sheet as Sheet;
  const back = (z: C): C => div(re(-E), z);
  switch (x.face + partner) {
    case 'V3V1':
      return at('E1', x.sheet, p1, lambda(p2));
    case 'V0H1':
      return at('E1', x.sheet, back(p1), div(re(E * E), mul(mul(p1, p1), tau0(p2))));
    case 'V3H0':
      return at('E1', other, back(conj(p1)), scale(-1, conj(tau0(p2))));
    case 'V0V2':
      return at('E2', x.sheet, p1, lambda(p2));
    case 'V2H3':
      return at('E2', other, back(conj(p1)), div(re(-E * E), conj(mul(mul(p1, p1), tau0(p2)))));
    case 'V1H3':
      return at('E2', x.sheet, back(p1), scale(-1, tauInf(p2)));
    default:
      return undefined;
  }
}

/** Crosses the face that meets the given face in a corner; raw coordinates throughout. */
export function stepAround(x: TubePoint, L: number): TubePoint {
  const { face, p } = acrossCorner(x.face, x.p);
  const y = glue({ face, p: toNormal(face, p, L), sheet: x.sheet }, L);
  return { ...y, p: toRaw(y.face, y.p, L) };
}
/** The corner where both faces have height zero, with the given arguments of p1 and p2. */
export function cornerPoint(
  face: Face,
  at: Puncture,
  args: readonly [number, number],
  L: number,
): C2 {
  const point = (r: number): C2 =>
    toRaw(face, [polar(1, args[0]), fromLocal(face, at, polar(Math.exp(-r), args[1]))], L);
  const height = (r: number) => {
    const y = acrossCorner(face, point(r));
    return Math.log(abs(toNormal(y.face, y.p, L)[0]));
  };
  let [low, high] = [2.5, 3 * L];
  for (let i = 0; i < 60; i++) {
    const middle = (low + high) / 2;
    if (height(middle) > 0 === height(low) > 0) low = middle;
    else high = middle;
  }
  return point(low);
}
const cornerName = (x: TubePoint): string =>
  `${[x.face, acrossCorner(x.face, x.p).face].sort().join('')}${x.sheet > 0 ? '+' : '-'}`;

/** Follows a corner around until it returns to the same corner. */
export function followCorner(start: TubePoint, L: number): { names: string[]; end: TubePoint } {
  const names: string[] = [];
  let x = start;
  do {
    names.push(cornerName(x));
    x = stepAround(x, L);
  } while (cornerName(x) !== names[0] && names.length < 24);
  return { names, end: x };
}
/** The cycles into which the 24 corners fall. */
export function cornerCycles(L: number): string[][] {
  const cycles = new Map<string, string[]>();
  for (const face of FACES)
    for (const at of PUNCTURES)
      for (const sheet of [1, -1] as const) {
        const { names } = followCorner(
          { face, p: cornerPoint(face, at, [-0.7, 0.4], L), sheet },
          L,
        );
        cycles.set([...names].sort().join(' '), names);
      }
  return [...cycles.values()];
}

/** Euler number of the plane minus a number of points. */
const punctured = (points: number): number => 1 - points;
/**
 * Euler number of U, by the projection to u1. The fibre is the plane minus the finite points among
 * 1, 1/u1, 1/(1+u1); two of them agree at u1 = 1 and one is infinite at u1 = -1.
 */
export function eulerOfU(): number {
  const count = (u: number) =>
    new Set([1, 1 / u, 1 / (1 + u)].filter(Number.isFinite).map((x) => x.toFixed(9))).size;
  const special = [1, -1].filter((u) => count(u) < count(0.37));
  const base = punctured(1 + special.length);
  return base * punctured(count(0.37)) + special.reduce((sum, u) => sum + punctured(count(u)), 0);
}
/** Y is two copies of U and pieces that are products with a circle, which count zero. */
export const eulerOfY = (): number => 2 * eulerOfU();
/** Y minus T covers (Y minus T) / iota twice; T and the new solid torus count zero. */
export const eulerOfX = (): number => eulerOfY() / 2;
