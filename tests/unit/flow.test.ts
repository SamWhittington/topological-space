import { describe, expect, it } from 'vitest';
import {
  dumbbell,
  even,
  film,
  intrinsic,
  type Law,
  operate,
  pace,
  type Point,
  POINTS,
  step,
} from '../../src/exhibits/flow/model';

const LAWS: Law[] = ['mean', 'ricci'];
const widest = (p: Point[]) => Math.max(...p.map(([, r]) => r));
const starting = (law: Law, p: Point[]) => (law === 'mean' ? p : intrinsic(p));

/** Lets it flow until a time or until something has happened. */
function run(law: Law, profile: Point[], until: (time: number, profile: Point[]) => boolean) {
  let time = 0;
  for (let i = 1; !until(time, profile) && i < 200_000; i++) {
    const went = pace(law, profile);
    profile = step(law, profile, went);
    if (i % 16 === 0) profile = even(law, profile);
    time += went;
  }
  return { profile, time };
}

describe.each(LAWS)('the %s flow', (law) => {
  it('shrinks a round sphere as r^2 = R^2 - 4 t, and leaves it round', () => {
    const ball = Array.from({ length: 400 }, (_, i): Point => {
      const angle = (Math.PI * i) / 399;
      return [law === 'mean' ? -Math.cos(angle) : angle, Math.sin(angle)];
    });
    const { profile, time } = run(law, even(law, ball), (t) => t > 0.15);
    const r = Math.sqrt(1 - 4 * time);
    expect(widest(profile)).toBeCloseTo(r, 3);
    // From pole to pole, by its own measure.
    const long = law === 'mean' ? 2 * r : Math.PI * r;
    expect(profile[POINTS - 1][0] - profile[0][0]).toBeCloseTo(long, 2);
  });

  it('pinches a neck as r^2 = 2 (T - t)', () => {
    const seen: [number, number][] = [];
    const neck = (p: Point[]) => Math.min(...p.slice(25, -25).map(([, r]) => r));
    run(law, starting(law, dumbbell(2, 0.2)), (time, profile) => {
      const r = neck(profile);
      if (r < 0.1) seen.push([time, r * r]);
      return r < 0.045;
    });
    const [[t, a], [u, b]] = [seen[0], seen[seen.length - 1]];
    // The slope is -2 in the limit, and on the way there less steep by the inverse of a logarithm.
    expect((b - a) / (u - t)).toBeLessThan(-1.3);
    expect((b - a) / (u - t)).toBeGreaterThan(-2.05);
  });

  it('ends, after a cut at each neck, with pieces that are round', () => {
    for (const balls of [2, 3]) {
      const { frames, cuts, end } = film(law, dumbbell(balls, 0.18));
      expect(cuts).toHaveLength(balls - 1);
      // From each cut on there is a piece more, until the first is gone.
      const [first] = cuts;
      expect(frames.filter((f) => f.time < first).every((f) => f.pieces.length === 1)).toBe(true);
      expect(frames.find((f) => f.time >= first)!.pieces.length).toBeGreaterThan(1);
      expect(end).toBeGreaterThan(cuts[0]);
      const late = [...frames]
        .reverse()
        .find((f) => f.pieces.length && widest(f.pieces[0]) > 0.09)!;
      const [piece] = late.pieces;
      const long = piece[POINTS - 1][0] - piece[0][0];
      // Long pieces grow round, though not at once.
      const roundness = long / (law === 'mean' ? 2 : Math.PI) / widest(piece);
      expect(roundness).toBeGreaterThan(0.95);
      expect(roundness).toBeLessThan(1.12);
    }
  });
});

describe('a neck', () => {
  it('cuts a thin neck and lets a wide one be', () => {
    for (const law of LAWS) {
      expect(film(law, dumbbell(2, 0.2)).cuts).toHaveLength(1);
      expect(film(law, dumbbell(2, 0.44)).cuts).toHaveLength(0);
    }
  });
});

describe('a cut', () => {
  it('leaves two closed pieces, and a profile without a thin neck as it is', () => {
    const thin = dumbbell(2, 0.03);
    const parts = operate('mean', thin);
    expect(parts).toHaveLength(2);
    for (const p of parts) expect([p.length, p[0][1], p[POINTS - 1][1]]).toEqual([POINTS, 0, 0]);
    expect(operate('mean', dumbbell(2, 0.3))).toHaveLength(1);
  });
});
