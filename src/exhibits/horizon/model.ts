/**
 * De Sitter space in the slicing by flat space, with the Hubble time as the unit. Galaxies rest in
 * comoving coordinates, one to a cell of size 1. There light runs straight, and in a conformal time
 * whose distance to the end of all time is `room`: the comoving distance that light sent now can cover.
 */

/** The comoving Hubble radius at time 0. */
const FIRST = 7;
/** Galaxies are born when it is this large. */
export const BIRTH = 21;
/** The radius of a galaxy, which gravity holds together while space grows. */
export const SIZE = 0.0072;
export const LAST = 5;

export const roomAt = (time: number) => FIRST * Math.exp(-time);

/** By how much light is stretched on its way from a comoving distance. */
export const stretch = (room: number, distance: number) => (room + distance) / room;

/** Galaxies that light sent now will still reach, and those whose light has reached us, on average. */
export const reachable = (room: number) => (4 / 3) * Math.PI * room ** 3;
export const visible = (room: number) => (4 / 3) * Math.PI * (BIRTH - room) ** 3;

/** An event, by its comoving place, in the space of five dimensions in which de Sitter space is a hyperboloid. */
export function event([x, y, z]: readonly number[], room: number): number[] {
  const past = room * room - (x * x + y * y + z * z);
  return [x, y, z, (1 + past) / 2, (1 - past) / 2].map((c) => c / room);
}
