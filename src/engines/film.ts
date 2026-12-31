/** The colours of a film of soap. */
import { float, pow, sin, sqrt, vec3 } from 'three/tsl';
import type { Float, Vec3 } from './nodes';

/** The refractive index of soapy water, and the wavelengths of red, green and blue in nanometres. */
const INDEX = 1.33;
const WAVES = [612, 549, 464] as const;

/** How much of each colour a film of this thickness reflects: light from its two sides meets, or cancels. */
export function film(thickness: Float, facing: Float): Vec3 {
  const inside = sqrt(
    float(1).sub(
      facing
        .mul(facing)
        .oneMinus()
        .div(INDEX ** 2),
    ),
  );
  const path = thickness.mul(inside).mul(2 * Math.PI * INDEX);
  return pow(sin(vec3(path.div(WAVES[0]), path.div(WAVES[1]), path.div(WAVES[2]))), vec3(2));
}
