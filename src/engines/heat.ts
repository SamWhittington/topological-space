/** The light of hot bodies. */
import { exp, max, min, pow, vec3 } from 'three/tsl';
import type { Float, Vec3 } from './nodes';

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
