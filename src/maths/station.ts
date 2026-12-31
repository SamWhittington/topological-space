/** Where one is in the two tetrahedra, and what it means to pass a wall. */
import { dot, type Mat, multiply, straighten } from './geometry';
import { place } from './pose';
import type { Tetrahedron } from './tetrahedra';

/** A place in the two tetrahedra: in which, and where in it. */
export interface Station {
  room: number;
  pose: Mat;
}

/** Whoever has left through a wall, carried back into the tetrahedron behind it. */
export function carryBack(
  both: Tetrahedron[],
  { room, pose }: Station,
  crossed: (room: number, wall: number) => void = () => {},
): Station {
  for (let left = 0; left < 200; left++) {
    const out = both[room].planes.findIndex((plane) => dot(plane, place(pose)) > 1e-12);
    if (out < 0) break;
    crossed(room, out);
    pose = straighten(-1, multiply(both[room].glue[out], pose));
    room = 1 - room;
  }
  return { room, pose };
}

/** How much a passage through a wall climbs, in the one way that adds up to nothing round every edge. */
export const climb = (room: number, wall: number) => ((room + wall) % 2 ? -0.5 : 0.5);
