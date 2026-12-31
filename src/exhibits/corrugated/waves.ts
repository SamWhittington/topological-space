/** The same as the model, in the shader: waves over waves, in closed form at every point of the square. */
import { cos, cross, dot, float, Fn, normalize, sin, sqrt, vec2, vec3 } from 'three/tsl';
import type { Node } from 'three/webgpu';
import type { Float, Vec3 } from '../../engines/nodes';
import { LARGE, SMALL, WAVES } from './model';

type Vec2 = Node<'vec2'>;
type Place = (p: Vec2) => Vec3;

function bessel(n: number, x: Float): Float {
  const square = x.mul(x).div(-4).toVar();
  const factors = Array.from({ length: 7 }, (_, i) => 1 / ((i + 1) * (i + 1 + n)));
  // Horner's way through the series.
  const sum = factors.reduceRight<Float>((rest, f) => square.mul(f).mul(rest).add(1), float(1));
  let first: Float = float(1);
  for (let k = 1; k <= n; k++) first = first.mul(x.div(2 * k));
  return first.mul(sum);
}
const swing = Fn(([share]: [Float]) => {
  // So near by the first terms of the series, turned round, that two steps of Newton's are enough.
  const lack = share.oneMinus().max(0).toVar();
  const x = sqrt(lack)
    .mul(2)
    .mul(lack.mul(lack.mul(0.077).add(0.125)).add(1))
    .toVar();
  for (let i = 0; i < 2; i++) x.addAssign(bessel(0, x).sub(share).div(bessel(1, x).max(0.05)));
  return x.clamp(0, 2.404);
}).setLayout({ name: 'swing', type: 'float', inputs: [{ name: 'share', type: 'float' }] });

export function waves(shares: Float[]) {
  /** The round torus and its slopes. */
  function round(p: Vec2): [Vec3, Vec3, Vec3] {
    const [a, b] = [p.x.mul(2 * Math.PI).toVar(), p.y.mul(2 * Math.PI).toVar()];
    const [ca, sa, cb, sb] = [cos(a), sin(a), cos(b), sin(b)].map((x) => x.toVar());
    const far = cb.mul(SMALL).add(LARGE).toVar();
    return [
      vec3(far.mul(ca), far.mul(sa), sb.mul(SMALL)),
      vec3(sa.negate(), ca, 0)
        .mul(far.mul(2 * Math.PI))
        .toVar(),
      vec3(sb.mul(ca).negate(), sb.mul(sa).negate(), cb)
        .mul(2 * Math.PI * SMALL)
        .toVar(),
    ];
  }

  /** The frame in which waves of number i swing at a point with these slopes, and how high they are there. */
  function frame(i: number, fx: Vec3, fy: Vec3) {
    const [k, l] = WAVES[i].line;
    const [e, f, g] = [dot(fx, fx), dot(fx, fy), dot(fy, fy)].map((x) => x.toVar());
    const [a, b, c] = [e.oneMinus(), f.negate(), g.oneMinus()];
    const lack = [a.sub(c.div(4)), c.div(8).add(b.div(4)), c.div(8).sub(b.div(4))][i];
    const crest = fx.mul(l).sub(fy.mul(k)).toVar();
    const over = fx.sub(crest.mul(dot(fx, crest).div(dot(crest, crest)))).toVar();
    const short = sqrt(dot(over, over)).toVar();
    const long = sqrt(short.mul(short).add(lack.max(0).mul(shares[i]))).toVar();
    return {
      crest,
      along: over.div(short).toVar(),
      up: normalize(cross(fx, fy)).toVar(),
      long,
      angle: swing(short.div(long)).toVar(),
    };
  }
  const phase = (i: number, p: Vec2) =>
    p.x
      .mul(WAVES[i].line[0])
      .add(p.y.mul(WAVES[i].line[1]))
      .mul(WAVES[i].count)
      .fract()
      .mul(2 * Math.PI);

  const slopes = (f: Place, p: Vec2, h: number): [Vec3, Vec3] => [
    f(p.add(vec2(h, 0)))
      .sub(f(p.sub(vec2(h, 0))))
      .div(2 * h)
      .toVar(),
    f(p.add(vec2(0, h)))
      .sub(f(p.sub(vec2(0, h))))
      .div(2 * h)
      .toVar(),
  ];
  const laid = (f: (p: Vec2) => [Vec3, Vec3, Vec3], i: number): Place =>
    Fn(([p]: [Vec2]) => {
      const [at, fx, fy] = f(p);
      const { along, up, long, angle } = frame(i, fx, fy);
      const u = phase(i, p).toVar();
      let [on, high]: Float[] = [float(0), float(0)];
      for (const n of [1, 3, 5]) {
        const sign = n === 3 ? -2 : 2;
        high = high.add(
          bessel(n, angle)
            .mul(sin(u.mul(n)))
            .mul(sign / n),
        );
        on = on.sub(
          bessel(n + 1, angle)
            .mul(sin(u.mul(n + 1)))
            .mul(sign / (n + 1)),
        );
      }
      return at.add(
        along
          .mul(on)
          .add(up.mul(high))
          .mul(long.div(2 * Math.PI * WAVES[i].count)),
      );
    }).setLayout({ name: `laid${i}`, type: 'vec3', inputs: [{ name: 'p', type: 'vec2' }] });

  // In 32 bits a step must not be too small.
  const STEP = 4e-4;
  const first = laid(round, 0);
  const second = laid((p) => [first(p), ...slopes(first, p, STEP)], 1);

  /** The slopes after waves of number i, but for what is smaller the more waves there are. */
  function after(i: number, p: Vec2, fx: Vec3, fy: Vec3): [Vec3, Vec3] {
    const { crest, along, up, long, angle } = frame(i, fx, fy);
    const turn = angle.mul(cos(phase(i, p))).toVar();
    const over = along
      .mul(cos(turn))
      .add(up.mul(sin(turn)))
      .mul(long)
      .toVar();
    const [k, l] = WAVES[i].line;
    // fx and fy again, from the ways along the crests and over them.
    const part = dot(fx, crest).div(dot(crest, crest)).toVar();
    const x = over.add(crest.mul(part)).toVar();
    return [x, x.mul(l).sub(crest).div(k).toVar()];
  }

  /** The normals at a point of the square: without the finest waves, and with them to the share `fine`. */
  function normals(p: Vec2, fine: Float): [Vec3, Vec3] {
    const two = after(1, p, ...slopes(first, p, STEP));
    const smooth = normalize(cross(...two)).toVar();
    const three = after(2, p, ...two);
    return [
      smooth,
      normalize(smooth.mul(fine.oneMinus()).add(normalize(cross(...three)).mul(fine))),
    ];
  }
  return { surface: second, normals };
}
