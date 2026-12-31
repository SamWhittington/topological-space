/** Where rays meet the pillars that stand over some points of the surface, in closed form. */
import {
  abs,
  atan,
  cos,
  dot,
  exp,
  float,
  If,
  int,
  length,
  log,
  Loop,
  pow,
  select,
  sign,
  sin,
  sqrt,
  uniform,
  vec2,
  vec3,
} from 'three/tsl';
import { type Node, Vector4 } from 'three/webgpu';
import { type Float, type Int, type Vec3, type Vec4, vectors } from '../../engines/nodes';
import { disc, type Foot, type Place, seen, type Space } from './model';

type Vec2 = Node<'vec2'>;
const MOST = 61;
/** Of a pillar. */
export const RADIUS = 0.085;

const cross2 = (a: Vec2, b: Vec2): Float => a.x.mul(b.y).sub(a.y.mul(b.x));

/** The pillars of a space as one eye sees them. */
export function hall() {
  const [k, t, count] = [uniform(0), uniform(0), uniform(0)];
  const stores = [0, 1].map(() => Array.from({ length: MOST }, () => new Vector4()));
  /** Middle and radius of the circle that a pillar covers in the drawing, and its colour; its foot and level. */
  const [circle, foot] = stores.map((store) => vectors(store)) as [
    (i: Int) => Vec4,
    (i: Int) => Vec4,
  ];

  /** The length for s = 1 / T by the tangent of the curvature K. */
  const arc = (K: Float, s: Float): Float => {
    const root = sqrt(abs(K).max(1e-12)).toVar();
    const x = root.div(s).toVar();
    const closed = atan(root, s).div(root);
    const open = log(x.add(1).div(x.oneMinus().max(1e-6)))
      .mul(0.5)
      .div(root);
    return select(abs(K).lessThan(1e-7), float(1).div(s), select(K.greaterThan(0), closed, open));
  };
  const area = (p: Vec2, q: Vec2): Float => {
    const x = cross2(p, q).div(dot(p, q).mul(k).div(4).add(1)).toVar();
    return select(abs(k).lessThan(1e-4), x.div(2), atan(x.mul(k).div(4)).mul(2).div(k));
  };

  /** Where a ray from the eye first meets a pillar. To be called within a shader function. */
  function meet(towards: Vec3, halo?: Vec3) {
    // Along the surface, and up.
    const flat = vec2(towards.x, towards.z.negate()).toVar();
    const u = length(flat).max(1e-4).toVar();
    const w = towards.y;
    const way = flat.div(u).toVar();
    const aside = vec2(way.y.negate(), way.x).toVar();
    const bend = t.mul(w).mul(2).div(u).toVar();
    const K = bend.mul(bend).add(k).div(4).toVar();

    // The nearest pillar has the largest s: the circles of ray and pillar meet where D s^2 - 2 A s + C = 0.
    const best = float(-1e9).toVar();
    const which = int(0).toVar();
    Loop({ start: int(0), end: int(count), type: 'int' }, ({ i }) => {
      const own = circle(i as unknown as Int).toVar();
      const A = dot(way, own.xy).toVar();
      const D = dot(own.xy, own.xy).sub(own.z.mul(own.z)).toVar();
      const C = D.mul(bend).mul(bend).div(4).sub(dot(aside, own.xy).mul(bend)).add(1).toVar();
      const gap = A.mul(A).sub(D.mul(C)).toVar();
      const s = A.add(sign(D).mul(sqrt(gap.max(0))))
        .div(D)
        .toVar();
      const comes = K.greaterThan(1e-7).or(s.greaterThan(0).and(s.mul(s).add(K).greaterThan(0)));
      If(gap.greaterThan(0).and(comes).and(s.greaterThan(best)), () => {
        best.assign(s);
        which.assign(i as unknown as Int);
      });
      if (!halo) return;
      // Light round a pillar that is passed in front.
      const near = own.z.mul(own.z).toVar();
      const soft = near.div(near.sub(gap.min(0)));
      const tone = own.w;
      (halo as ReturnType<typeof halo.toVar>).addAssign(
        tint(tone)
          .mul(pow(soft, 1.6))
          .mul(select(A.greaterThan(0), 1, 0))
          .mul(exp(length(own.xy).mul(-0.55)))
          .mul(tint(tone))
          .mul(0.05),
      );
    });

    const own = circle(which).toVar();
    const stands = foot(which).toVar();
    const T = float(1).div(best).toVar();
    const half = bend.mul(T).div(2).toVar();
    const P = way
      .mul(T)
      .add(aside.mul(half.mul(T)))
      .div(half.mul(half).add(1))
      .toVar();
    const long = arc(K, best).toVar();
    const far = long.div(u).toVar();
    const swept = float(0).toVar();
    If(abs(k).greaterThan(0.12), () => {
      swept.assign(
        bend
          .mul(2)
          .div(k)
          .mul(arc(bend.mul(bend).div(4), best).sub(long)),
      );
    }).Else(() => {
      // Near k = 0 that would be a small difference of large numbers.
      for (const [x, weight] of RULE)
        for (const side of [1, -1]) {
          const y = long.mul((1 + side * x) / 2);
          const root = sqrt(abs(K).max(1e-10)).toVar();
          const z = root.mul(y).toVar();
          const wave = select(K.greaterThan(0), sin(z), exp(z).sub(exp(z.negate())).div(2));
          const even = select(K.greaterThan(0), cos(z), exp(z).add(exp(z.negate())).div(2));
          // bend T^2 / (2 + bend^2 T^2 / 2) with T = wave / (even root)
          const top = wave.div(root).toVar();
          swept.addAssign(
            bend
              .mul(top)
              .mul(top)
              .div(even.mul(even).mul(2).add(bend.mul(bend).mul(top).mul(top).div(2)))
              .mul(long)
              .mul(weight / 2),
          );
        }
    });
    const height = w.mul(long).div(u).add(t.mul(swept));
    const level = height.sub(stands.z).sub(area(stands.xy, P).mul(t).mul(2)).toVar();

    return {
      found: best.greaterThan(-1e8),
      which,
      P,
      half,
      way,
      aside,
      u,
      own,
      stands,
      far,
      level,
    };
  }

  /** A point as the pillar over `foot` sees it: by the motion that takes the foot to the middle. */
  function shift(at: Vec2, p: Vec2): Vec2 {
    const c = k.div(4);
    const top = p.sub(at).toVar();
    const low = vec2(dot(at, p).mul(c).add(1), cross2(at, p).mul(c)).toVar();
    return vec2(dot(top, low), top.y.mul(low.x).sub(top.x.mul(low.y)));
  }

  /** Sets up the hall of a space for an eye in it. */
  function set(space: Space, eye: Place, pillars: Foot[]) {
    [k.value, t.value, count.value] = [space.k, space.t, Math.min(MOST, pillars.length)];
    pillars.slice(0, MOST).forEach(({ foot: at, hue }, i) => {
      const { foot: p, level } = seen(space, eye, at);
      const { middle, radius } = disc(space.k, p, RADIUS);
      stores[0][i].set(middle[0], middle[1], radius, hue);
      stores[1][i].set(p[0], p[1], level, 0);
    });
  }
  return { set, meet, shift };
}

const RULE = [
  [0.1834346424956498, 0.362683783378362],
  [0.525532409916329, 0.3137066458778873],
  [0.7966664774136267, 0.2223810344533745],
  [0.9602898564975363, 0.1012285362903763],
] as const;

/** A colour of the wheel, none of them dark. */
export function tint(hue: Float): Vec3 {
  const part = (shift: number) => cos(hue.add(shift)).mul(0.5).add(0.5);
  return vec3(part(0), part(-2.1).mul(0.85), part(2.1)).mul(0.86).add(0.14);
}
