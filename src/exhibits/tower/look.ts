/** The tower in light: posts of ice, beams of gold and rose, and floors of thin glass. */
import {
  abs,
  dot,
  exp,
  float,
  fract,
  If,
  int,
  min,
  mix,
  pow,
  select,
  smoothstep,
  vec3,
} from 'three/tsl';
import type { Float, Int, Vec3 } from '../../engines/nodes';
import { view } from '../../engines/view';
import { FAR, hall } from './hall';

/** The light of the haze, how fast things fade into it, and the tangent of half the field of view. */
const HAZE = [0.006, 0.01, 0.03] as const;
const FADE = 0.46;
const FIELD = 0.85;
const ICE = vec3(0.3, 0.62, 1);
const GOLD = vec3(1, 0.55, 0.13);
const ROSE = vec3(1, 0.16, 0.38);
/** Of the finer lines on the floors, so many go to one beam. */
const FINE = 5;

const tint = (kind: Int): Vec3 =>
  select(
    kind.equal(1),
    GOLD,
    select(kind.equal(2), ROSE, select(kind.equal(3), vec3(0.95, 0.8, 0.72), ICE)),
  ) as unknown as Vec3;

export function look() {
  const { uniforms, picture } = view(FIELD);
  const { meet, set, tall } = hall();
  const faded = (far: Float) =>
    exp(far.mul(-FADE))
      .sub(Math.exp(-FADE * FAR))
      .max(0);

  const colour = picture(vec3(...HAZE), ({ towards, pixel }, film) => {
    // Height is up in the picture; the torus lies level.
    const way = vec3(towards.x, towards.z.negate(), towards.y);
    const found = meet(
      way,
      pixel,
      (c, far, going) => {
        const slant = abs(going.z).max(0.08);
        const blur = pixel.mul(far).div(slant).mul(FINE).toVar();
        const line = (x: Float) => {
          const away = float(0.5).sub(abs(fract(x.mul(FINE)).sub(0.5)));
          const wide = blur.add(0.035);
          return smoothstep(wide, 0, away).mul(float(0.035).div(wide));
        };
        const rim = pow(abs(going.z).oneMinus(), 3);
        const light = GOLD.mul(line(c.y))
          .add(ROSE.mul(line(c.x)))
          .mul(0.9)
          .add(vec3(0.1, 0.2, 0.42).mul(rim.mul(0.5).add(0.06)));
        // Far off the finer lines would only be noise.
        const clear = faded(far)
          .mul(exp(far.mul(-0.35)))
          .toVar();
        film.glow(light.mul(clear).mul(0.6) as unknown as Vec3);
        film.cover(vec3(...HAZE), min(rim.mul(0.3).add(0.08), 1));
      },
      (step, far, beam) => {
        const d = beam.x.max(0);
        const halo = float(0.0011).div(d.mul(d).add(0.0035)).mul(step);
        film.glow(
          tint(int(beam.y.add(0.5)))
            .mul(halo)
            .mul(faded(far)) as unknown as Vec3,
        );
      },
    );
    If(found.kind.greaterThanEqual(0), () => {
      const tone = tint(found.kind).toVar();
      const facing = dot(found.normal, found.way).negate().clamp(0, 1).toVar();
      const sky = found.normal.z.mul(0.5).add(0.5);
      // Halfway from floor to floor a post has a ring of light.
      const ring = select(
        found.kind.equal(0),
        smoothstep(0.03, 0.018, tall.mul(0.5).sub(abs(found.z))),
        0,
      );
      const shine = pow(facing, 40).mul(1.3);
      const light = tone
        .mul(facing.mul(0.1).add(sky.mul(0.07)).add(0.015))
        .add(tone.mul(pow(facing.oneMinus(), 2.5)).mul(1.25))
        .add(mix(tone, vec3(1, 1, 1), 0.45).mul(shine))
        .add(vec3(0.75, 0.9, 1).mul(ring).mul(3))
        .add(select(found.kind.equal(3), tone.mul(0.22), vec3(0, 0, 0)));
      film.cover(
        light
          .mul(faded(found.far))
          .add(vec3(...HAZE).mul(faded(found.far).oneMinus())) as unknown as Vec3,
        float(1),
      );
    });
  });
  return { colour, uniforms, set };
}
