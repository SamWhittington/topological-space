/** A sky of spiral galaxies in a universe that grows ever faster. */
import {
  abs,
  Break,
  cos,
  dot,
  exp,
  float,
  floor,
  If,
  length,
  Loop,
  max,
  min,
  mix,
  normalize,
  select,
  sign,
  sin,
  smoothstep,
  sqrt,
  step,
  uint,
  uniform,
  vec3,
  vec4,
} from 'three/tsl';
import { glow, photograph } from '../../engines/heat';
import type { Float, Vec3 } from '../../engines/nodes';
import { view } from '../../engines/view';
import { home, randoms, spiral, stars } from './galaxy';
import { BIRTH, SIZE } from './model';

const VIOLET = vec3(0.5, 0.08, 1);

export function look() {
  const { uniforms, picture } = view(0.8);
  /** What is left of conformal time. */
  const room = uniform(1);
  /** Your speed through the galaxies, ahead, as a share of that of light. */
  const speed = uniform(0);
  /** Whether galaxies that are out of reach for ever are marked. */
  const marks = uniform(0);

  /** Who moves sees the sky drawn together ahead, bluer there and redder behind. */
  const aberration = (towards: Vec3) => {
    const ahead = uniforms.eye.mul(vec4(0, 0, -1, 0)).xyz;
    const c = dot(towards, ahead).toVar();
    const slow = float(1).sub(speed.mul(c)).toVar();
    const rest = sqrt(float(1).sub(speed.mul(speed)));
    const doppler = rest.div(slow).toVar();
    const aside = towards.sub(ahead.mul(c));
    const d = normalize(
      ahead.mul(c.sub(speed).div(slow)).add(aside.mul(doppler)).add(1e-6),
    ).toVar();
    return { d, doppler };
  };

  /** The galaxy of a cell of the lattice, if there is one and the ray passes through it. */
  const galaxy = (
    cell: Vec3,
    o: Vec3,
    d: Vec3,
    doppler: Float,
    pixel: Float,
    add: (light: Vec3) => void,
  ) => {
    const random = randoms(
      uint(cell.x.add(512))
        .add(uint(cell.y.add(512)).mul(1024))
        .add(uint(cell.z.add(512)).mul(1048576))
        .toVar(),
    );
    const middle = cell.add(0.5).add(vec3(random(1), random(2), random(3)).sub(0.5).mul(0.78));
    const away = middle.sub(o).toVar();
    const nearest = dot(away, d).toVar();
    const aside = away.sub(d.mul(nearest)).toVar();
    // It has its size from gravity: in comoving measure it was larger when its light set out.
    const radius = room
      .add(nearest)
      .mul(random(10).mul(random(10)).mul(1.5).add(0.45).mul(SIZE))
      .toVar();
    If(length(aside).lessThan(radius).and(nearest.greaterThan(0.02)), () => {
      const z = random(4).mul(2).sub(1);
      const angle = random(5).mul(2 * Math.PI);
      const s = sqrt(float(1).sub(z.mul(z)));
      const normal = vec3(s.mul(cos(angle)), s.mul(sin(angle)), z).toVar();
      const lean = dot(d, normal).toVar();
      const steep = max(abs(lean), 0.07).mul(select(lean.lessThan(0), -1, 1));
      const T = nearest.add(dot(aside, normal).div(steep));
      const { core, disc } = spiral({
        at: d.mul(T).sub(away).div(radius),
        normal,
        depth: min(float(1).div(abs(steep)), 3.5),
        turn: random(6).mul(2 * Math.PI),
        winding: random(7)
          .mul(3)
          .add(3.2)
          .mul(sign(random(8).sub(0.5))),
        detail: smoothstep(0.06, 0.012, pixel.mul(nearest).div(radius)),
      });
      const bulge = exp(length(aside).div(radius).pow(2).mul(-90)).mul(0.9);
      // Light on its way is stretched as space is: a hot body looks like a cooler one.
      const cooler = room.div(room.add(nearest)).mul(doppler).toVar();
      const light = photograph(glow(cooler.mul(random(11).mul(1.8).add(3.6))))
        .mul(core.add(bulge))
        .add(photograph(glow(cooler.mul(random(9).mul(10).add(7)))).mul(disc))
        .mul(smoothstep(BIRTH, BIRTH - 4, room.add(nearest)))
        .toVar();
      const lost = marks.mul(step(room, length(away)));
      add(mix(light, VIOLET.mul(dot(light, vec3(0.7, 0.7, 0.4))), lost.mul(0.9)));
    });
  };

  const colour = picture(vec3(0.0008, 0.001, 0.003), (ray, film) => {
    const own = home(ray.towards.xyz);
    film.glow(own.light);
    film.cover(vec3(0, 0, 0), own.share);
    const { d, doppler } = aberration(ray.towards.xyz);
    const o = ray.from.xyz.toVar();
    // From cell to cell of the comoving lattice, in which light runs straight.
    const cell = floor(o).toVar();
    const inverse = vec3(1, 1, 1).div(d).toVar();
    const next = cell.add(step(0, d)).sub(o).mul(inverse).toVar();
    Loop(64, () => {
      galaxy(cell, o, d, doppler, ray.pixel.div(doppler), film.glow);
      const side = step(next.xyz, next.yzx).mul(step(next.xyz, next.zxy)).toVar();
      If(min(next.x, min(next.y, next.z)).greaterThan(float(BIRTH).sub(room)), () => {
        Break();
      });
      next.addAssign(side.mul(abs(inverse)));
      cell.addAssign(side.mul(sign(d)));
    });
    film.glow(stars(ray.towards.xyz, ray.pixel));
  });
  return { colour, uniforms, room, speed, marks };
}
