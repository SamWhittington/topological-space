/** The plane of surgery slopes, and what stands in the space that a slope makes. */
import { dot, form, type Mat, multiply, straighten, type Vec } from '../../maths/geometry';
import { COMPLETE, type Surgery, surgery, volume } from '../../maths/knot';
import { beamAt, clear, type Obstacle, place } from '../../maths/pose';
import { SIDES, type Tetrahedron, tetrahedra } from '../../maths/tetrahedra';

export const BEAM = 0.022;
/** The area of the torus round the core, the same for all slopes. That of the unfilled knot may be up to 2 sqrt 3. */
const AREA = 0.7;

export interface Slope {
  p: number;
  q: number;
}

/** The knot without a filling. */
export const UNFILLED: Slope = { p: COMPLETE, q: 0 };

export interface Filled {
  slope: Slope;
  volume: number;
  both: Tetrahedron[];
  /** The radius of the tube round the core. */
  radius: number;
}

export function fill(slope: Slope): Filled | null {
  const found = surgery(slope.p, slope.q);
  if (!found) return null;
  return { slope, volume: volume(found), both: tetrahedra(found), radius: tube(found) };
}

/** A tube of radius r has the area |Im(conj(u) v)| sinh r cosh r: u and v move it along and turn it. */
function tube({ u, v }: Surgery): number {
  return Math.asinh((2 * AREA) / Math.abs(u[0] * v[1] - u[1] * v[0])) / 2;
}

/** A place in the two tetrahedra: in which, and where in it. */
export interface Station {
  room: number;
  pose: Mat;
}

/** Back in the right tetrahedron, and clear of the tubes and the beams. */
export function settle({ both, radius }: Filled, { room, pose }: Station, size: number): Station {
  for (let left = 0; left < 200; left++) {
    const out = both[room].planes.findIndex((plane) => dot(plane, place(pose)) > 1e-12);
    if (out < 0) break;
    pose = straighten(-1, multiply(both[room].glue[out], pose));
    room = 1 - room;
  }
  const { planes, tubes } = both[room];
  const cores = tubes.map(({ ends: [a, b] }) => (p: Vec): Obstacle => {
    const [x, y] = [dot(a, p), dot(b, p)];
    const [e, f, g, h] = [0, 1, 2, 3].map((i) => a[i] * y + b[i] * x);
    return {
      away: [e, f, g, -h],
      distance: Math.acosh(Math.sqrt(Math.max(1, x * y))),
      least: radius + size,
    };
  });
  const beams = SIDES.flatMap((i) =>
    SIDES.filter((j) => j > i).map((j) => {
      const [a, b] = [planes[i], planes[j]];
      return beamAt(-1, a, b, form(-1, a, b), BEAM + size / 2);
    }),
  );
  return { room, pose: clear(-1, pose, [...beams, ...cores]) };
}

const divisor = (a: number, b: number): number => (b ? divisor(b, a % b) : Math.abs(a));

/** Whether a slope is that of a surgery proper: two whole numbers without a common factor. */
export const isWhole = ({ p, q }: Slope) =>
  Number.isInteger(p) && Number.isInteger(q) && divisor(p, q) === 1;

/** The slopes in the plane that make closed manifolds, and those of them that are not hyperbolic. */
export const WHOLE: (Slope & { exceptional: boolean })[] = [];
for (let q = 0; q <= 4; q++)
  for (let p = q ? -9 : 1; p <= (q ? 9 : 1); p++)
    if (isWhole({ p, q }))
      WHOLE.push({ p, q, exceptional: q === 0 || (q === 1 && Math.abs(p) <= 4) });

/** For each direction in the plane, how near to the middle a slope can be before the structure breaks down. */
export function rim(directions: number): Slope[] {
  return Array.from({ length: directions }, (_, i) => {
    const angle = (Math.PI * i) / (directions - 1);
    const [x, y] = [Math.cos(angle), Math.sin(angle) / 2.5];
    let [low, high] = [0.5, 9];
    for (let j = 0; j < 12; j++) {
      const middle = (low + high) / 2;
      if (surgery(x * middle, y * middle)) high = middle;
      else low = middle;
    }
    return { p: x * high, q: y * high };
  });
}
