/** What a hall of pillars looks like: fluted stone with rings of light, in a haze. */
import {
  abs,
  atan,
  cos,
  dot,
  exp,
  float,
  fract,
  If,
  normalize,
  smoothstep,
  uniform,
  vec3,
} from 'three/tsl';
import { rimOf } from '../../engines/nodes';
import { view } from '../../engines/view';
import { rings } from './model';
import { hall, tint } from './pillars';

/** From ring to ring on a pillar, the light of the haze, and the tangent of half the field of view. */
const RINGS = 0.7;
const HAZE = [0.009, 0.016, 0.045] as const;
const FIELD = 0.8;

export function look() {
  const { uniforms, picture } = view(FIELD);
  const { set: put, meet, shift } = hall();
  const apart = uniform(RINGS);
  const set: typeof put = (space, ...rest) => {
    apart.value = rings(space, RINGS);
    put(space, ...rest);
  };

  const colour = picture(vec3(...HAZE), ({ towards, pixel }, film) => {
    const halo = vec3(0, 0, 0).toVar();
    const { found, P, half, way, aside, u, own, stands, far, level } = meet(towards.xyz, halo);
    If(found, () => {
      // The outward direction, and the way of the ray there: both are turned as the drawing is.
      const out = P.sub(own.xy).div(own.z).toVar();
      const turned = way
        .mul(half.mul(half).oneMinus())
        .add(aside.mul(half.mul(2)))
        .div(half.mul(half).add(1));
      const facing = dot(turned, normalize(out)).negate().mul(u).clamp(0, 1).toVar();

      const tone = tint(own.w).toVar();
      const blur = pixel.mul(far).div(u.max(0.1)).div(apart).mul(1.2).toVar();
      const away = abs(fract(level.div(apart)).sub(0.5)).toVar();
      const ring = smoothstep(blur.add(0.035), float(0.035).sub(blur).max(0), away).mul(
        float(0.07).div(blur.add(0.07)),
      );
      const glow = exp(away.mul(-9));
      const round = shift(stands.xy, P);
      const flute = cos(atan(round.y, round.x).mul(12)).mul(0.5).add(0.5);
      const stone = vec3(0.05, 0.06, 0.09).add(tone.mul(0.05));
      const light = stone
        .mul(facing.mul(0.9).add(0.25))
        .mul(flute.mul(0.5).add(0.6))
        .add(tone.mul(tone).mul(glow).mul(0.95).mul(flute.mul(0.45).add(0.65)))
        .add(tone.mul(ring).mul(2.1))
        .add(vec3(0.2, 0.32, 0.6).mul(rimOf(facing, 4)).mul(0.5));
      const haze = exp(far.mul(-0.2));
      film.cover(light.mul(haze).add(vec3(...HAZE).mul(haze.oneMinus())), float(1));
    });
    film.glow(halo);
  });
  return { colour, uniforms, set };
}
