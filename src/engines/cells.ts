/**
 * Follows rays of light through a cell whose faces are glued. A ray that leaves through a face is
 * carried back into the cell, so its coordinates stay small however far it goes.
 *
 * In the cell stand a lamp at the origin and a beam along every edge. Both are met exactly. What is
 * thinner than a pixel covers only its share of it, so distant beams fade and do not flicker.
 */
import {
  abs,
  Break,
  dot,
  float,
  If,
  int,
  Loop,
  max,
  min,
  select,
  sqrt,
  vec2,
  vec4,
} from 'three/tsl';
import { cn, sn } from '../maths/geometry';
import { beamsOf } from './beams';
import type { Room } from './rooms';
import { rounds } from './rounds';
import {
  arc,
  type Float,
  form,
  fromOrigin,
  gradient,
  type Int,
  reaches,
  shrink,
  type Square,
  type Vec4,
} from './nodes';

export const LAMP = 1;
export const BEAM = 2;
export const BODY = 3;
export const PILLAR = 4;

/** Where a ray meets something. */
export interface Meeting {
  kind: Int;
  at: Vec4;
  /** The direction of the ray there. */
  along: Vec4;
  normal: Vec4;
  /** How far the ray has come. */
  distance: Float;
  /** The share of the pixel that is covered. */
  cover: Float;
  /** The two walls that are nearest. */
  walls: [Int, Int];
}

export interface March {
  room: Room;
  /** Sines of the radii of the lamp and the beams, where there are any. */
  lamp?: number;
  beam?: number;
  from: Vec4;
  towards: Vec4;
  /** The angle that a pixel subtends. */
  pixel: Float;
  /** How far to look, and through how many cells at most. */
  far: number;
  steps: number;
  /** Tests for further things: calls `found` with T and the covector of the surface. */
  bodies?(p: Vec4, d: Vec4, distance: Float, found: (T: Float, normal: Vec4) => void): void;
  /**
   * Tests for further round things: calls `found` with their square, by a measure in which their edge is at
   * 1 and which is `finer` than length there, and with the covector of the surface at T.
   */
  pillars?(
    p: Vec4,
    d: Vec4,
    found: (square: Square, finer: Float, normal: (T: Float) => Vec4) => void,
  ): void;
  /** Every stretch of the ray, from p along d as far as T. */
  stretch?(p: Vec4, d: Vec4, T: Float, distance: Float): void;
  /** Every passage through a wall, before the ray is carried back. */
  wall?(face: Int, meeting: Pick<Meeting, 'at' | 'along' | 'distance'>): void;
  /** Every meeting. The ray goes on behind it unless `stop` is called. */
  meet(meeting: Meeting, stop: () => void): void;
}

/**
 * A ray that has met a surface does not meet it again within this T. One that has passed a wall looks
 * back as far, lest what it meets just there falls between the cells.
 */
const LEAVE = 1e-4;
/**
 * In a curved space longer stretches than this are divided. On a sphere T has no end at a quarter of the
 * way round, and in hyperbolic space what is met far off comes from the difference of large numbers.
 */
const STRETCH = 1.1;

export function march(m: March): void {
  const { room } = m;
  const { k } = room;
  const long = k !== 0 && room.width > STRETCH;
  const most = sn(k, STRETCH) / cn(k, STRETCH);

  const p = vec4(m.from).toVar();
  const d = vec4(m.towards).toVar();
  const distance = float(0).toVar();
  const from = float(LEAVE).toVar();
  // Sine and cosine of the distance: a pencil of light spreads as the sine.
  const S = float(0).toVar();
  const C = float(1).toVar();
  const beams = m.beam ? beamsOf(room, m.beam, p, d) : undefined;
  const width = (T: Float) =>
    abs(S.add(C.mul(T)))
      .mul(shrink(k, T))
      .mul(m.pixel)
      .add(1e-7);

  Loop(m.steps, () => {
    const T = float(1e9).toVar();
    const out = int(0).toVar();
    // Written out, for the walls may be constants. One that the ray does not approach is met very far off.
    const heights = room.walls.map((wall, i) => {
      const plane = wall();
      const height = dot(plane, p).toVar();
      const speed = dot(plane, d).toVar();
      const t = max(height.negate(), 1e-9).div(max(speed, 1e-20)).toVar();
      out.assign(select(t.lessThan(T), int(i), out));
      T.assign(min(T, t));
      return [height, speed];
    });
    if (long) {
      out.assign(select(T.greaterThan(most), int(-1), out));
      T.assign(min(T, most));
    }
    const end = shrink(k, T).toVar();
    const widest = max(width(float(0)), width(T))
      .mul(0.5)
      .toVar();

    const kind = int(0).toVar();
    const cover = float(1).toVar();
    const normal = vec4(0, 0, 0, 0).toVar();
    const walls = vec2(float(out), float(out)).toVar();

    const round = rounds(k, { width, from, T, cover });
    const { lamp } = m;
    if (lamp) {
      const bulb = fromOrigin(p, d);
      If(reaches(k, bulb, widest.add(lamp)), () => {
        round(bulb, lamp, () => {
          kind.assign(LAMP);
          normal.assign(vec4(p.xyz.add(d.xyz.mul(T)), 0));
        });
      });
    }

    if (beams && m.beam) {
      const { first, beam } = beams.search(heights, from, T, end, widest);
      If(first.lessThan(T), () => {
        const { square, e, f, a, u, b, v } = beams.line(beam);
        round(square, m.beam!, () => {
          const [x, y] = [a.add(u.mul(T)).toVar(), b.add(v.mul(T)).toVar()];
          kind.assign(BEAM);
          normal.assign(e.mul(x.sub(y.mul(beam.z))).add(f.mul(y.sub(x.mul(beam.z)))));
          walls.assign(beam.xy);
        });
      });
    }
    m.pillars?.(p, d, (square, finer, covector) => {
      round(
        square,
        1,
        () => {
          kind.assign(PILLAR);
          normal.assign(covector(T));
        },
        finer,
      );
    });
    m.bodies?.(p, d, distance, (t, covector) => {
      If(t.greaterThan(from).and(t.lessThan(T)), () => {
        T.assign(t);
        kind.assign(BODY);
        cover.assign(1);
        normal.assign(covector);
      });
    });

    m.stretch?.(p, d, T, distance);
    const c = shrink(k, T).toVar();
    const at = p.add(d.mul(T)).mul(c).toVar();
    const s = S.add(C.mul(T)).mul(c).toVar();
    if (k) {
      d.assign(d.sub(p.mul(T.mul(k))).mul(c));
      C.assign(C.sub(S.mul(T.mul(k))).mul(c));
    }
    p.assign(at);
    S.assign(s);
    distance.addAssign(arc(k, T));

    const nothing = kind.equal(0);
    If(long ? nothing.and(out.greaterThanEqual(0)) : nothing, () => {
      m.wall?.(out, { at: p, along: d, distance });
      from.assign(-LEAVE);
      room.cross(out, p, d);
      if (k) {
        p.divAssign(sqrt(form(k, p, p).mul(k)));
        d.subAssign(p.mul(form(k, d, p).mul(k)));
      }
      d.divAssign(sqrt(form(k, d, d)));
      If(distance.greaterThan(m.far), () => {
        Break();
      });
    }).ElseIf(kind.greaterThan(0), () => {
      from.assign(LEAVE);
      m.meet(
        {
          kind,
          at: p,
          along: d,
          normal: gradient(k, normal, p).toVar(),
          distance,
          cover,
          walls: [int(walls.x), int(walls.y)],
        },
        () => Break(),
      );
    });
  });
}
