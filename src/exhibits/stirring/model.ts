/**
 * Three rods in a line stir a fluid. By turns the left two and the right two change places, by half a turn
 * about the point between them, the one way and the other. The fluid turns with them within `INNER`, rests beyond `OUTER`, and in
 * between turns by less and less.
 */
export type Point = readonly [number, number];
/** All three rods, or only the left two. */
export type Way = 'braid' | 'pair';

/** From rod to rod, and how thick they are. */
export const APART = 0.46;
export const ROD = 0.055;
export const INNER = APART / 2 + ROD + 0.02;
export const OUTER = 1.5 * APART - ROD - 0.01;

/** Which pair is exchanged in half a period, about which point, and with what sense. */
export function move(way: Way, half: number): { centre: number; sense: number } {
  const right = way === 'braid' && half % 2 === 1;
  return { centre: (right ? 1 : -1) * (APART / 2), sense: right ? -1 : 1 };
}

const smooth = (x: number) => x * x * x * (x * (6 * x - 15) + 10);
/** The share of the turn at the distance r from its middle. */
const share = (r: number) => 1 - smooth(Math.min(1, Math.max(0, (r - INNER) / (OUTER - INNER))));

/** Where a point of the fluid is after so many halves of a period. */
export function carry(way: Way, [x, y]: Point, halves: number): Point {
  for (let i = 0; i < halves; i++) {
    const { centre, sense } = move(way, i);
    const [u, v] = [x - centre, y];
    const angle = sense * Math.PI * smooth(Math.min(1, halves - i)) * share(Math.hypot(u, v));
    const [c, s] = [Math.cos(angle), Math.sin(angle)];
    [x, y] = [centre + c * u - s * v, s * u + c * v];
  }
  return [x, y];
}

/** The rods after so many halves, in the order in which they began. */
export const rods = (way: Way, halves: number): Point[] =>
  [-APART, 0, APART].map((x) => carry(way, [x, 0], halves));

/** The least growth in a period that the braid forces on any fluid. */
export const FORCED = (3 + Math.sqrt(5)) / 2;

/** By how many times a thread from the middle rod to the right one has grown, after so many exchanges. */
export const GROWN: Record<Way, number[]> = {
  braid: [1, 4.5, 8.4, 16, 27, 49, 85, 160, 270, 500, 810, 1600, 2800, 4900, 8900, 15000, 28000],
  pair: [1, 4.5, 8.6, 13, 17, 21, 25, 29, 34, 38, 42, 46, 50, 54, 59, 63, 67],
};
