/** The hall seen from where you hover: frames of light at equal steps of height, as hot as you see them. */
import {
  abs,
  acosh,
  asinh,
  atan,
  cos,
  dot,
  exp,
  float,
  If,
  min,
  pow,
  smoothstep,
  uniform,
  vec3,
  vec4,
} from 'three/tsl';
import { BEAM, BODY, march } from '../../engines/cells';
import { glow, photograph } from '../../engines/heat';
import { arc, type Float, shrink, type Vec3 } from '../../engines/nodes';
import { cellRoom } from '../../engines/rooms';
import { view } from '../../engines/view';
import { HALL } from './model';

/** The tangent of half the field of view, the sine of the radius of the pillars, and from frame to frame. */
const FIELD = 0.75;
const PILLAR = 0.05;
const STEP = 0.3;
/** Thousands of kelvin, for whoever is beside a frame. */
const HOT = 3.4;
/** The sine of the height at which a ray is given up. */
const DARK = 45;

export function look() {
  const { uniforms, picture } = view(FIELD);
  /** The sine of your own height. */
  const here = uniform(1);
  const room = cellRoom(HALL);

  const colour = picture(vec3(0, 0, 0), ({ from, towards, pixel }, film) => {
    /** Light from something at a height, reddened or turned blue on its way to you. */
    const light = (sine: Float, power: Float): Vec3 =>
      photograph(glow(here.div(abs(sine).max(0.02)).mul(HOT)).add(1e-9)).mul(power);
    /** How near a height is to that of a frame, in shares of a step: 0 there and a half between two. */
    const near = (sine: Float) => {
      const x = asinh(abs(sine)).div(STEP).toVar();
      // None at the edge itself, where it would be infinitely hot.
      return abs(x.sub(x.add(0.5).floor())).add(smoothstep(0.8, 0.6, x));
    };
    march({
      room,
      beam: PILLAR,
      from,
      towards,
      pixel,
      far: 9,
      steps: 64,
      wall(_, { at, along, distance }) {
        // A thread of light on the wall, as wide as it is or as a pixel, and a glow about it.
        const slant = float(1).div(abs(along.z).add(0.3));
        const wide = pixel.mul(exp(distance)).mul(0.5).mul(slant).div(STEP).toVar();
        const away = near(at.z).toVar();
        const thread = smoothstep(wide.add(0.014), float(0.007), away).mul(
          float(0.02).div(wide.add(0.02)),
        );
        const haze = exp(away.mul(-12)).mul(0.09).add(0.022);
        film.glow(
          light(
            at.z,
            thread
              .mul(1.5)
              .add(haze)
              .mul(exp(distance.mul(-0.16))),
          ),
        );
      },
      bodies(p, _d, _distance, found) {
        // So near to the horizon all light is gone, and 32 bits no longer tell a point from its neighbour.
        If(abs(p.z).greaterThan(DARK), () => {
          found(float(3e-4), vec4(0, 0, 1, 0));
        });
      },
      stretch(p, d, T, distance) {
        // The edge of space, where light turns back. On its glass are rings about the middle of the hall.
        const t = p.z.negate().div(d.z).toVar();
        If(t.greaterThan(0).and(t.lessThan(T)), () => {
          const q = p.add(d.mul(t)).toVar();
          const c = shrink(-1, t).toVar();
          const far = distance.add(arc(-1, t)).toVar();
          const out = acosh(q.w.mul(c).max(1.0001)).div(0.306).toVar();
          const wide = pixel.mul(exp(far)).mul(0.9).div(abs(d.z).add(0.15)).toVar();
          const away = abs(out.fract().sub(0.5));
          const ring = smoothstep(wide.add(0.05), float(0.03), away).mul(
            float(0.05).div(wide.add(0.05)),
          );
          const spoke = pow(abs(cos(atan(q.y, q.x).mul(8))), 40)
            .mul(smoothstep(0.4, 1, out))
            .mul(0.35);
          film.glow(
            vec3(0.2, 0.42, 1)
              .mul(exp(far.mul(-0.2)))
              .mul(ring.add(spoke).mul(0.5).add(0.06)),
          );
        });
      },
      meet({ kind, at, along, normal, distance, cover }, stop) {
        If(kind.equal(BODY), () => {
          stop();
        });
        If(kind.equal(BEAM), () => {
          const facing = dot(along.xyz, normal.xyz).sub(along.w.mul(normal.w)).negate().clamp(0, 1);
          const away = near(at.z);
          const ring = smoothstep(0.1, 0.05, away);
          const fade = exp(distance.mul(-0.2));
          const metal = light(at.z, facing.mul(0.16).add(pow(facing.oneMinus(), 3).mul(0.22)));
          const flutes = cos(asinh(abs(at.z)).mul(60))
            .mul(0.12)
            .add(0.88);
          film.cover(
            metal
              .mul(flutes)
              .add(light(at.z, ring.mul(1.5).add(exp(away.mul(-9)).mul(0.3))))
              .mul(fade),
            min(cover, 1),
          );
        });
        If(film.open.lessThan(0.02), () => {
          stop();
        });
      },
    });
  });
  return { colour, uniforms, here };
}
