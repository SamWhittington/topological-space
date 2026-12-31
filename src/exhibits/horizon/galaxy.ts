/** How galaxies and stars shine. */
import {
  abs,
  atan,
  cos,
  cross,
  dot,
  exp,
  float,
  floor,
  hash,
  length,
  log,
  max,
  min,
  mx_fractal_noise_float,
  normalize,
  pow,
  select,
  sign,
  sin,
  smoothstep,
  sqrt,
  uint,
  vec2,
  vec3,
} from 'three/tsl';
import type { Node } from 'three/webgpu';
import type { Float, Vec3 } from '../../engines/nodes';

/** Planck's law at three wavelengths, for a temperature in thousands of kelvin, by its value at 6500 K. */
export function glow(temperature: Float): Vec3 {
  // h c / (wavelength k), in thousands of kelvin, for red, green and blue.
  const energies = [23.6, 26.3, 31.1] as const;
  const white = energies.map((e) => Math.exp(e / 6.5) - 1) as [number, number, number];
  return vec3(...white).div(exp(min(vec3(...energies).div(temperature), 60)).sub(1));
}

/** A film sees faint things: brightness counts by a small power of it, and colour stays. */
export function photograph(light: Vec3): Vec3 {
  const top = max(light.x, max(light.y, light.z)).add(1e-9).toVar();
  return light.mul(pow(top, -0.72));
}

/** Numbers from 0 to 1 that belong to a seed. */
export const randoms = (seed: Node<'uint'>) => (i: number) => hash(seed.add(uint(i * 7919)));

export interface Spiral {
  /** From the middle of the galaxy to the point, by its radius. */
  at: Vec3;
  normal: Vec3;
  /** How much of the disc lies on the way: 1 from above, more from the side. */
  depth: Float;
  turn: Float;
  winding: Float;
  /** How sharply it is seen, from 0 to 1. */
  detail: Float;
}

/** A disc with a bulge, two arms with knots of young stars, and dust on their inner sides. */
export function spiral({ at, normal, depth, turn, winding, detail }: Spiral): {
  core: Float;
  disc: Float;
} {
  const u = normalize(cross(normal, vec3(0.123, 0.915, 0.384))).toVar();
  const r = length(at).add(1e-4).toVar();
  const angle = atan(dot(at, cross(normal, u)), dot(at, u))
    .add(turn)
    .toVar();
  const phase = angle
    .mul(2)
    .add(log(r.add(0.05)).mul(winding))
    .toVar();
  const wave = (shift: number, sharp: number) =>
    pow(cos(phase.add(shift)).mul(0.5).add(0.5), sharp);
  const fine = (a: number, b: number) =>
    sin(
      angle
        .mul(a)
        .add(r.mul(b))
        .add(sin(r.mul(b * 0.37).add(angle.mul(3)))),
    );
  const knots = fine(7, 23).mul(fine(11, -31)).add(fine(17, 57).mul(0.6)).mul(detail);
  const lane = wave(0.95, 7)
    .mul(smoothstep(0.08, 0.25, r))
    .mul(0.7);
  const arms = wave(0, 3)
    .mul(max(knots.mul(0.8).add(1), 0))
    .mul(1.8)
    .add(wave(1.7, 6).mul(0.35));
  const edge = smoothstep(1, 0.55, r).toVar();
  return {
    core: exp(r.mul(r).mul(-260))
      .mul(3)
      .add(exp(r.mul(-12)).mul(1.1))
      .mul(edge),
    disc: exp(r.mul(-3.9)).mul(arms.add(0.13)).mul(float(1).sub(lane)).mul(edge).mul(depth),
  };
}

/** Stars of your own galaxy, one to each patch of the sky, most of them faint. */
export function stars(d: Vec3, pixel: Float): Vec3 {
  // The sky as a cube, with a grid on each of its sides.
  const size = abs(d).toVar();
  const top = max(size.x, max(size.y, size.z)).toVar();
  const side = select(
    size.x.equal(top),
    vec3(d.yz, sign(d.x)),
    select(size.y.equal(top), vec3(d.zx, sign(d.y).add(3)), vec3(d.xy, sign(d.z).add(6))),
  ).toVar();
  const place = side.xy.div(top).mul(30).toVar();
  const patch = floor(place).toVar();
  const random = randoms(
    uint(patch.x.add(64))
      .add(uint(patch.y.add(64)).mul(256))
      .add(uint(side.z.add(2)).mul(65536)),
  );
  const off = length(place.sub(patch).sub(vec2(random(1), random(2)).mul(0.8).add(0.1)));
  // As wide as a pixel at least, with a faint halo.
  const near = off.div(max(pixel.mul(22), 0.02)).toVar();
  const spot = exp(near.mul(near).negate()).add(exp(near.mul(-0.8)).mul(0.04));
  return photograph(glow(random(4).mul(9).add(3.4)))
    .mul(spot)
    .mul(pow(random(3), 12))
    .mul(2.4);
}

/**
 * Your own galaxy hangs below you. It is bound to you and does not move away. Near as it is, its arms are
 * clouds: noise that the turning of the disc has wound up.
 */
export function home(d: Vec3): { light: Vec3; share: Float } {
  const normal = normalize(vec3(0.42, 1, -0.3)).toVar();
  const T = float(-1.1).div(dot(d, normal)).toVar();
  const at = d
    .mul(T)
    .add(normal.mul(1.1))
    .sub(vec3(-1.05, 0.02, 1.45))
    .mul(0.47)
    .toVar();
  const u = normalize(cross(normal, vec3(0.123, 0.915, 0.384))).toVar();
  const [x, y] = [dot(at, u), dot(at, cross(normal, u))];
  const r = sqrt(x.mul(x).add(y.mul(y)))
    .add(1e-3)
    .toVar();
  const wound = atan(y, x)
    .add(log(r.add(0.04)).mul(2.5))
    .toVar();
  const cloud = (scale: number, layer: number) =>
    mx_fractal_noise_float(
      vec3(cos(wound).mul(r), sin(wound).mul(r), layer).mul(scale),
      6,
      2.1,
      0.55,
    );
  const rough = cloud(7, 0.3).toVar();
  const fine = cloud(17, 1.7).toVar();
  const phase = wound.mul(2).add(rough.mul(1.3)).add(0.4).toVar();
  const wave = (shift: number, sharp: number) =>
    pow(cos(phase.add(shift)).mul(0.5).add(0.5), sharp);

  const edge = smoothstep(1, 0.5, r)
    .mul(select(T.greaterThan(0), 1, 0))
    .toVar();
  const fall = exp(r.mul(-3.1)).mul(edge).toVar();
  const arms = wave(0, 2.6)
    .mul(max(rough.add(fine.mul(0.8)).mul(0.9).add(0.85), 0))
    .toVar();
  const nurseries = smoothstep(0.34, 0.75, fine.add(wave(0.25, 5).mul(0.35))).mul(wave(0.2, 3));
  const dust = smoothstep(-0.1, 0.55, wave(1, 4).add(rough.mul(0.9)).sub(0.25)).mul(
    smoothstep(0.06, 0.2, r),
  );

  const old = vec3(1, 0.72, 0.42).mul(
    exp(r.mul(r).mul(-190))
      .mul(2.6)
      .add(exp(r.mul(-9)).mul(1.1))
      .add(fall.mul(0.14)),
  );
  const young = vec3(0.36, 0.55, 1).mul(arms).mul(fall).mul(1.7);
  const pink = vec3(1, 0.22, 0.42).mul(nurseries).mul(fall).mul(1.5);
  const veil = vec3(1, 1, 1).sub(vec3(0.62, 0.78, 0.9).mul(dust).mul(0.85));
  return {
    light: old.add(young).add(pink).mul(veil).mul(edge),
    share: fall
      .mul(arms.add(dust))
      .mul(1.6)
      .add(exp(r.mul(-9)))
      .clamp(0, 0.94),
  };
}
