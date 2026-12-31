/** The surface for the graphics card: the same formula as `surface` in the model. */
import { abs, cos, exp, float, Fn, If, pow, select, sin, sqrt, uniform, vec3 } from 'three/tsl';
import { BufferGeometry, Float32BufferAttribute } from 'three/webgpu';
import type { Float, Vec3 } from '../../engines/nodes';
import type { Phase } from './model';

const OMEGA = 2;

/** Points (latitude, longitude), closer together where nothing hides their steps. */
export function sphere(rows: number, columns: number): BufferGeometry {
  const [points, index]: number[][] = [[], []];
  const end = Math.PI / 2 - 0.0015;
  for (let i = 0; i <= rows; i++)
    for (let j = 0; j <= columns; j++) {
      points.push(-end + (2 * end * i) / rows, (2 * Math.PI * j) / columns, 0);
      if (i === rows || j === columns) continue;
      const a = i * (columns + 1) + j;
      const b = a + columns + 1;
      index.push(a, a + 1, b, b, a + 1, b + 1);
    }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(points, 3));
  geometry.setIndex(index);
  return geometry;
}

export function moving() {
  const phase = {
    t: uniform(0),
    q: uniform(0),
    alpha: uniform(1),
    beta: uniform(1),
    xi: uniform(1),
    lambda: uniform(1),
  };
  const symmetry = uniform(2);
  /** What takes the surface to the middle of the picture, and to one size. */
  const middle = uniform(0);
  const size = uniform(1);
  const surface = Fn(([latitude, longitude]: [Float, Float]) => {
    const { t, q, alpha, beta, xi, lambda } = phase;
    const n = symmetry;
    const kappa = n.sub(1).div(n.mul(2));
    const [c, s] = [cos(latitude).toVar(), sin(latitude).toVar()];
    const power = pow(c, n).toVar();
    const [co, si] = [cos(longitude).toVar(), sin(longitude).toVar()];
    const twist = s.mul(OMEGA);
    const wave = sin(n.mul(longitude)).sub(q.mul(t));
    const ridge = t.div(n).mul(cos(n.mul(longitude)));
    const place = vec3(0, 0, 0).toVar();
    If(lambda.lessThan(1), () => {
      const own = t.mul(lambda.oneMinus().add(lambda.mul(power)));
      const x = own.mul(co).sub(lambda.mul(twist).mul(si)).toVar();
      const y = own.mul(si).add(lambda.mul(twist).mul(co)).toVar();
      const square = x.mul(x).add(y.mul(y)).toVar();
      const wound = twist.mul(wave).mul(power).sub(ridge.mul(power).mul(power));
      const round = t.mul(pow(abs(t), kappa.mul(2))).mul(s);
      const z = lambda.mul(wound).sub(lambda.oneMinus().mul(round));
      const shrink = c.mul(pow(square, kappa.sub(1)));
      place.assign(vec3(x.mul(shrink), y.mul(shrink), z.negate().div(square)));
    }).Else(() => {
      const p = float(1).sub(abs(q.mul(t)));
      const other = n.sub(1).mul(longitude);
      const x = power
        .mul(t.mul(co).add(p.mul(sin(other))))
        .sub(twist.mul(si))
        .toVar();
      const y = power
        .mul(t.mul(si).add(p.mul(cos(other))))
        .add(twist.mul(co))
        .toVar();
      const z = twist.mul(wave).sub(ridge.mul(power));
      const square = x.mul(x).add(y.mul(y)).toVar();
      const damp = xi.mul(power).mul(power).add(square).toVar();
      const height = z.mul(power).div(damp).toVar();
      const gamma = sqrt(alpha.mul(beta)).mul(2).toVar();
      const swell = exp(gamma.mul(height)).toVar();
      const below = alpha
        .mul(c)
        .mul(c)
        .add(beta.mul(square).mul(pow(damp, kappa.mul(-2))))
        .toVar();
      const shrink = pow(damp, kappa.negate()).mul(c).mul(swell).div(below);
      const small = height.mul(gamma.mul(height).mul(0.5).add(1));
      const rise = select(
        abs(gamma.mul(height)).lessThan(0.01),
        small,
        swell.sub(1).div(gamma.max(1e-6)),
      );
      const lift = sqrt(alpha.div(beta)).mul(
        c
          .mul(c)
          .mul(swell)
          .div(below)
          .sub(float(1).div(alpha.add(beta))),
      );
      place.assign(vec3(x.mul(shrink), y.mul(shrink), lift.sub(rise)));
    });
    return place.sub(vec3(0, 0, middle)).div(size);
  }).setLayout({
    name: 'eversion',
    type: 'vec3',
    inputs: [
      { name: 'latitude', type: 'float' },
      { name: 'longitude', type: 'float' },
    ],
  });

  const set = (n: number, now: Phase, box: { middle: number; size: number }) => {
    symmetry.value = n;
    middle.value = box.middle;
    size.value = box.size;
    for (const key of Object.keys(phase) as (keyof Phase)[]) phase[key].value = now[key];
  };
  const at = (latitude: Float, longitude: Float) => surface(latitude, longitude) as unknown as Vec3;
  return { at, set };
}
