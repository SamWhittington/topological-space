/** The craft in which you travel: three crystals, bounded by planes of the space itself. */
import { abs, dot, float, If, int, Loop, max, min, select, sign, vec3, vec4 } from 'three/tsl';
import type { Curvature } from '../../maths/geometry';
import {
  type Float,
  fromPoint,
  type Int,
  type Mat4,
  reaches,
  type Vec3,
  type Vec4,
} from '../../engines/nodes';

/** Hull, wings and fin: centre and half-lengths, in units of the craft. It looks along -z. */
const CRYSTALS = [
  { centre: [0, 0, 0], half: [0.2, 0.17, 1] },
  { centre: [0, -0.02, 0.3], half: [0.95, 0.045, 0.42] },
  { centre: [0, 0.2, 0.55], half: [0.04, 0.42, 0.34] },
] as const;

/** Tests a ray against the crafts, each given by the map from the cell to its own frame, and its place. */
export function crafts(
  k: Curvature,
  size: number,
  frames: (i: Int) => Mat4,
  places: (i: Int) => Vec4,
  count: Int,
  p: Vec4,
  d: Vec4,
  found: (T: Float, normal: Vec4) => void,
): void {
  Loop({ start: int(0), end: count, type: 'int' }, ({ i }) => {
    If(reaches(k, fromPoint(k, p, d, places(i)), float(size * 1.1)), () => {
      const frame = frames(i);
      const from = frame.mul(p).toVar();
      const along = frame.mul(d).toVar();
      for (const { centre, half } of CRYSTALS) {
        // Inside is |x| + |y| + |z| < w for these coordinates: a double pyramid on eight planes.
        const local = (v: Vec4) =>
          vec4(
            v.xyz.sub(vec3(...centre).mul(v.w.mul(size))).div(vec3(...half).mul(size)),
            v.w,
          ).toVar();
        const [a, b] = [local(from), local(along)];
        const [enter, leave] = [float(-1e9).toVar(), float(1e9).toVar()];
        const side = vec3(0, 0, 0).toVar();
        for (let s = 0; s < 8; s++) {
          const signs = vec3(s & 1 ? 1 : -1, s & 2 ? 1 : -1, s & 4 ? 1 : -1);
          const speed = dot(signs, b.xyz).sub(b.w).toVar();
          const T = a.w.sub(dot(signs, a.xyz)).div(speed).toVar();
          If(speed.greaterThan(0), () => {
            leave.assign(min(leave, T));
          }).Else(() => {
            side.assign(select(T.greaterThan(enter), signs, side));
            enter.assign(max(enter, T));
          });
        }
        If(enter.lessThan(leave), () => {
          const n = side.div(vec3(...half).mul(size)).toVar();
          const plane = vec4(
            n,
            dot(n, vec3(...centre).mul(size))
              .add(1)
              .negate(),
          );
          // A covector of the craft's frame, carried back to the cell.
          found(enter, plane.mul(frame));
        });
      }
    });
  });
}

/** Port is red and starboard green, as on a ship, so a copy shows how it is turned. */
export const paint = (local: Vec3): Vec3 =>
  select(
    abs(local.x).greaterThan(0.12),
    select(sign(local.x).lessThan(0), vec3(1, 0.13, 0.1), vec3(0.1, 0.9, 0.42)),
    vec3(0.9, 0.93, 1),
  );
