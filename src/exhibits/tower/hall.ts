/** Rays through the tower: each goes by steps as long as nothing is near, and is taken home from storey to storey. */
import {
  abs,
  Break,
  exp,
  dot,
  float,
  Fn,
  If,
  int,
  length,
  Loop,
  max,
  min,
  normalize,
  round,
  select,
  uniform,
  vec2,
  vec3,
  vec4,
} from 'three/tsl';
import { type Node, Vector2, Vector4 } from 'three/webgpu';
import type { Float, Int, Vec3, Vec4 } from '../../engines/nodes';
import { BALL, BEAM, grown, inverse, type Pair, times, type Tower } from './model';

type Vec2 = Node<'vec2'>;
const STEPS = 120;
export const FAR = 8;
const [SHORTEST, LONGEST] = [0.004, 0.28];

const on = (m: Vec4, p: Vec2): Vec2 => vec2(dot(m.xy, p), dot(m.zw, p));

/** What a ray meets: 0 for a post, 1 and 2 for beams along the two ways round, 3 for a ball, or -1 for nothing. */
export interface Met {
  kind: Int;
  far: Float;
  normal: Vec3;
  way: Vec3;
  z: Float;
}

export function hall() {
  const shape = uniform(new Vector2());
  const tall = uniform(1);
  /** The least share of a distance in the picture that is sure to be free. */
  const care = uniform(0.5);
  const [basis, across, glue, turn] = [0, 1, 2, 3].map(() => uniform(new Vector4()));
  const [unglue, unturn] = [0, 1].map(() => uniform(new Vector4()));
  /** From one gold beam to the next, and from one rose beam to the next. */
  const apart = uniform(new Vector2());
  const eye = uniform(new Vector2());
  const high = uniform(0);

  /** exp(z M): of M either the diagonal or the corner is zero. */
  const grow = (z: Float): Vec4 => {
    const e = exp(z.mul(shape.x)).toVar();
    return vec4(e, z.mul(shape.y), 0, float(1).div(e));
  };
  const slope = (z: Float, v: Vec3): [Vec2, Vec3] => {
    const u = vec2(v.x.mul(shape.x), v.x.mul(shape.y).sub(v.y.mul(shape.x))).toVar();
    return [on(grow(z).toVar(), v.xy).toVar(), vec3(u.mul(v.z), dot(v.xy, u).negate()).toVar()];
  };

  /** How far it is to the nearest beam, and its kind; the rest is the way out of it, before it has the length 1. */
  const near = Fn(([p, z]: [Vec2, Float]) => {
    const down = grow(z.negate()).toVar();
    const c = on(across, p).toVar();
    const way = vec2(basis.x, basis.z);
    const other = vec2(basis.y, basis.w);
    const [a, b] = [on(down, way).toVar(), on(down, other).toVar()];
    const here = on(down, p).toVar();
    // Of each of three rows of posts the nearest; the rows run along the shorter way round.
    const post = vec2(1e3, 1e3).toVar();
    const short = dot(a, a).lessThan(dot(b, b)).toVar();
    const [row, next] = [select(short, a, b).toVar(), select(short, b, a).toVar()];
    const first = round(select(short, c.y, c.x)).toVar();
    const size2 = dot(row, row).toVar();
    for (let j = -1; j <= 1; j++) {
      const left = here.sub(next.mul(first.add(j))).toVar();
      const away = left.sub(row.mul(round(dot(left, row).div(size2)))).toVar();
      If(dot(away, away).lessThan(dot(post, post)), () => {
        post.assign(away);
      });
    }

    const gold = c.y.sub(round(c.y)).mul(apart.x).toVar();
    const rose = c.x.sub(round(c.x)).mul(apart.y).toVar();
    const best = vec4(length(post).sub(BEAM), 0, post).toVar();
    const take = (far: Float, kind: number, out: Vec2) => {
      If(far.lessThan(best.x), () => {
        best.assign(vec4(far, kind, out));
      });
    };
    const side = (v: Vec2, s: Float): Vec2 => vec2(v.y.negate(), v.x).div(length(v)).mul(s);
    take(length(vec2(gold, z)).sub(BEAM), 1, side(way, gold));
    take(length(vec2(rose, z)).sub(BEAM), 2, side(other, rose).negate());
    take(length(vec3(post, z)).sub(BALL), 3, post);
    return best;
  }).setLayout({
    name: 'nearBeam',
    type: 'vec4',
    inputs: [
      { name: 'p', type: 'vec2' },
      { name: 'z', type: 'float' },
    ],
  });

  /**
   * Follows a ray. `floor` is called where it goes through a floor, with the place there in ways round; `by` at every
   * step, with its length and the nearest beam.
   */
  function meet(
    towards: Vec3,
    pixel: Float,
    floor: (c: Vec2, far: Float, way: Vec3) => void,
    by: (step: Float, far: Float, beam: Vec4) => void,
  ): Met {
    const p = vec2(eye).toVar();
    const z = float(high).toVar();
    const way = vec3(towards).toVar();
    const far = float(0).toVar();
    const kind = int(-1).toVar();
    const normal = vec3(0, 0, 1).toVar();
    Loop(STEPS, () => {
      const beam = near(p, z).toVar();
      If(beam.x.lessThan(max(pixel.mul(far).mul(0.35), 0.0006)), () => {
        kind.assign(int(beam.y.add(0.5)));
        normal.assign(normalize(vec3(beam.zw, select(beam.y.lessThan(0.5), 0, z))));
        Break();
      });
      If(far.greaterThan(FAR), () => {
        Break();
      });
      const h = beam.x.mul(care).clamp(SHORTEST, LONGEST).toVar();
      by(h, far, beam);
      const [p1, v1] = slope(z, way);
      const at = (v: Vec3, s: number) => way.add(v.mul(h.mul(s))).toVar();
      const w2 = at(v1, 0.5);
      const [p2, v2] = slope(z.add(way.z.mul(h).mul(0.5)), w2);
      const w3 = at(v2, 0.5);
      const [p3, v3] = slope(z.add(w2.z.mul(h).mul(0.5)), w3);
      const w4 = at(v3, 1);
      const [p4, v4] = slope(z.add(w3.z.mul(h)), w4);
      const before = z.toVar();
      const step = p1.add(p2.add(p3).mul(2)).add(p4).mul(h.div(6)).toVar();
      z.addAssign(way.z.add(w2.z.add(w3.z).mul(2)).add(w4.z).mul(h.div(6)));
      If(before.mul(z).lessThan(0), () => {
        const share = before.div(before.sub(z));
        floor(on(across, p.add(step.mul(share))), far.add(h.mul(share)), way);
      });
      p.addAssign(step);
      way.assign(normalize(way.add(v1.add(v2.add(v3).mul(2)).add(v4).mul(h.div(6)))));
      far.addAssign(h);
      If(abs(z).greaterThan(tall.mul(0.5)), () => {
        const up = z.greaterThan(0).toVar();
        p.assign(select(up, on(unglue, p), on(glue, p)));
        way.assign(vec3(select(up, on(unturn, way.xy), on(turn, way.xy)), way.z));
        z.subAssign(select(up, tall, tall.negate()));
      });
      p.subAssign(on(basis, round(on(across, p))));
    });
    return { kind, far: min(far, FAR), normal, way, z };
  }

  function set(space: Tower, at: Pair, z: number) {
    const { M, hand } = space;
    shape.value.set(M[0], M[1]);
    tall.value = space.tall;
    const whole = times(grown(M, space.tall), hand);
    basis.value.set(...space.basis);
    across.value.set(...inverse(space.basis));
    const [a, b, c, d] = space.basis;
    const area = a * d - b * c;
    apart.value.set(area / Math.hypot(a, c), area / Math.hypot(b, d));
    glue.value.set(...whole);
    unglue.value.set(...inverse(whole));
    turn.value.set(...hand);
    unturn.value.set(...inverse(hand));
    // At the top of a storey a step along the torus covers the most.
    care.value = Math.min(0.8, 1.25 / Math.hypot(...grown(M, space.tall / 2)));
    eye.value.set(...at);
    high.value = z;
  }
  return { meet, set, tall };
}
