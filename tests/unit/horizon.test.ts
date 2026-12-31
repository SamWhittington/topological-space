import { describe, expect, it } from 'vitest';
import { event, stretch } from '../../src/exhibits/horizon/model';

/** The metric of the space of five dimensions, with one time. */
const product = (a: number[], b: number[]) =>
  a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] - a[4] * b[4];
const less = (a: number[], b: number[]) => a.map((x, i) => x - b[i]);
/** The velocity of a galaxy at rest there, by its proper time: the comoving Hubble radius shrinks as e^-t. */
const velocity = (at: number[], room: number) => {
  const h = 1e-5;
  return less(event(at, room * Math.exp(-h)), event(at, room * Math.exp(h))).map(
    (x) => x / (2 * h),
  );
};

describe('de Sitter space', () => {
  const places = [
    [0, 0, 0],
    [1, 2, -0.5],
    [3, 0, 1],
    [0.1, 0.2, 0.3],
  ];

  it('is the hyperboloid of radius 1 in five dimensions, and galaxies fall freely in it', () => {
    for (const at of places)
      for (const room of [5, 1, 0.1]) {
        expect(product(event(at, room), event(at, room))).toBeCloseTo(1, 8);
        const u = velocity(at, room);
        expect(product(u, u)).toBeCloseTo(-1, 6);
      }
  });

  it('lets light run straight in comoving coordinates', () => {
    // Two events are joined by light where their difference has length 0.
    const [from, to] = [
      [1, 2, -0.5],
      [0, 0, 0],
    ];
    const distance = Math.hypot(...from);
    for (const room of [3, 1, 0.2]) {
      const way = less(event(to, room), event(from, room + distance));
      expect(product(way, way)).toBeCloseTo(0, 9);
    }
  });

  it('stretches light as the frequencies in five dimensions say', () => {
    for (const from of places.slice(1)) {
      const distance = Math.hypot(...from);
      const room = 0.7;
      const way = less(event([0, 0, 0], room), event(from, room + distance));
      const sent = product(way, velocity(from, room + distance));
      const received = product(way, velocity([0, 0, 0], room));
      expect(sent / received).toBeCloseTo(stretch(room, distance), 5);
    }
  });

  it('light sent now never reaches a galaxy beyond the Hubble radius', () => {
    // The proper distance in Hubble radii, on the slice of this moment, is that in comoving ones by the room.
    const room = 0.8;
    const arrives = (distance: number) => {
      // Light from here now reaches there when the room has shrunk by the distance, if any is left.
      const left = room - distance;
      if (left <= 0) return false;
      const way = less(event([distance, 0, 0], left), event([0, 0, 0], room));
      return Math.abs(product(way, way)) < 1e-9;
    };
    expect(arrives(0.99 * room)).toBe(true);
    expect(arrives(1.01 * room)).toBe(false);
  });
});
