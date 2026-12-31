/** The eye in a space, and the light that gathers in one pixel of its picture. */
import { float, Fn, normalize, screenCoordinate, uniform, vec3, vec4 } from 'three/tsl';
import { Matrix4, type Node, Vector2 } from 'three/webgpu';
import type { Float, Vec3, Vec4 } from './nodes';

export interface Sight {
  from: Vec4;
  towards: Vec4;
  /** The angle that a pixel subtends. */
  pixel: Float;
}

/** Light laid down from the front to the back. */
export interface Film {
  /** The share of the pixel that is still open. */
  open: Float;
  /** Light from something that covers a share of what is open. */
  cover(light: Vec3, share: Float): void;
  /** Light from the haze, which covers nothing. */
  glow(light: Vec3): void;
}

/** With the tangent of half the field of view, upwards. */
export function view(tangent: number) {
  const uniforms = {
    /** The frame of the eye, which looks along -z. */
    eye: uniform(new Matrix4()),
    size: uniform(new Vector2(1, 1)),
    jitter: uniform(new Vector2()),
    weight: uniform(1),
  };
  const { eye, size, jitter, weight } = uniforms;

  /** The picture that `paint` makes, before a ground that is this dark. */
  const picture = (ground: Vec3, paint: (sight: Sight, film: Film) => void): Vec4 =>
    Fn(([pixel]: [Node<'vec2'>]) => {
      const q = pixel.add(jitter).div(size).mul(2).sub(1).mul(tangent);
      const slope = vec3(q.x.mul(size.x).div(size.y), q.y.negate(), -1);
      const sum = vec3(0, 0, 0).toVar();
      const open = float(1).toVar();
      paint(
        {
          from: eye.mul(vec4(0, 0, 0, 1)),
          towards: eye.mul(vec4(normalize(slope), 0)),
          pixel: float(2 * tangent).div(size.y),
        },
        {
          open,
          cover(light, share) {
            sum.addAssign(light.mul(open).mul(share));
            open.mulAssign(share.oneMinus());
          },
          glow: (light) => sum.addAssign(light.mul(open)),
        },
      );
      return vec4(sum.add(ground.mul(open)), weight);
    }).setLayout({ name: 'picture', type: 'vec4', inputs: [{ name: 'pixel', type: 'vec2' }] })(
      screenCoordinate.xy,
    );

  return { uniforms, picture };
}
