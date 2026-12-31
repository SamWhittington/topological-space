import { describe, expect, it } from 'vitest';
import { COMPLETE, surgery, volume } from '../../src/maths/knot';

/** From SnapPy 3.1.1: slope, volume, shapes. Those that are not whole have a cone angle at the core. */
const SNAPPY: [number, number, number, [number, number], [number, number]][] = [
  [
    5,
    1,
    0.9813688289,
    [0.12953101131545236, 0.3730313363875792],
    [4.637447644638284, 1.687182315782418],
  ],
  [
    6,
    1,
    1.2844853005,
    [0.18674329048793284, 0.42729837242930574],
    [2.689342598954157, 1.705870087433735],
  ],
  [
    5,
    2,
    1.5294773294,
    [0.41090530902360267, 0.3592350011267533],
    [0.06460998843470614, 2.4745006157992284],
  ],
  [
    7,
    3,
    1.8058272136,
    [0.44874576709369374, 0.49062835634763496],
    [0.404953249214017, 1.6736594173462997],
  ],
  [
    5.5,
    1,
    1.1559561414,
    [0.164771868122439, 0.4037177072413644],
    [3.351491878102767, 1.7607968966681007],
  ],
  [
    4.6,
    1.3,
    1.0077034295,
    [0.2509547956156403, 0.22816535993714643],
    [0.36986729934392126, 6.8156364039356925],
  ],
  [
    0,
    2.5,
    1.607537829,
    [0.6244098902200557, 0.38008763823504976],
    [-0.31539289584510866, 1.3311441545302034],
  ],
  [
    3,
    2,
    1.4406990067,
    [0.49546560640755455, 0.31843440252242555],
    [-0.5306334840481061, 2.0188877027615164],
  ],
  [
    1,
    3,
    1.7319827787,
    [0.5943070765577548, 0.4400620668674303],
    [-0.09631386221872942, 1.3880341519526525],
  ],
  [
    100,
    1,
    2.0264705999,
    [0.4496717293902306, 0.8325375030413943],
    [0.5562992831019763, 0.8987751814133174],
  ],
];

describe('Dehn surgery on the figure-eight knot', () => {
  it.each(SNAPPY)('of slope (%d, %d) agrees with SnapPy', (p, q, size, z, w) => {
    const found = surgery(p, q)!;
    expect(volume(found)).toBeCloseTo(size, 8);
    [...found.z, ...found.w].forEach((x, i) => expect(x).toBeCloseTo([...z, ...w][i], 8));
  });

  it('leaves the complement as it is for slopes far out', () => {
    // Twice the volume of the regular ideal tetrahedron.
    expect(volume(surgery(COMPLETE, 0)!)).toBeCloseTo(2.0298832128193, 6);
  });

  it('is hyperbolic for every slope but ten', () => {
    // Thurston: the exceptions are infinity, 0, and 1 to 4 with either sign.
    for (const q of [1, 2, 3])
      for (let p = -9; p <= 9; p++) {
        const exceptional = q === 1 && Math.abs(p) <= 4;
        if (gcd(Math.abs(p), q) === 1)
          expect([p, q, !!surgery(p, q)]).toEqual([p, q, !exceptional]);
      }
  });

  it('gives slopes of either sign the same volume: the knot is its own mirror image', () => {
    for (const [p, q] of [
      [5, 1],
      [7, 2],
      [1, 2],
    ])
      expect(volume(surgery(-p, q)!)).toBeCloseTo(volume(surgery(p, q)!), 9);
  });

  it('only ever loses volume', () => {
    let last = 0;
    for (const p of [5, 6, 8, 12, 20, 60, 400]) {
      const now = volume(surgery(p, 1)!);
      expect(now).toBeGreaterThan(last);
      last = now;
    }
    expect(last).toBeLessThan(2.0298832128193);
  });

  it('loses less and less volume on a straight way out', () => {
    for (const [x, y] of [
      [1, 0.02],
      [1, 0.3],
      [0.5, 0.5],
      [0, 1],
      [-0.8, 0.31],
    ]) {
      let last = 0;
      for (let r = 0.5; r < 40; r *= 1.12) {
        const found = surgery(x * r, y * r);
        // Once there is a space, there is one from there on.
        expect(found !== null || last === 0).toBe(true);
        if (!found) continue;
        expect(volume(found)).toBeGreaterThan(last);
        last = volume(found);
      }
      // Neumann and Zagier: far out, pi^2 over the squared length of the slope on a cusp of area one.
      const far = surgery(x * 60, y * 60);
      const loss = (Math.PI ** 2 * 2 * Math.sqrt(3)) / (3600 * (x * x + 12 * y * y));
      expect((2.0298832128 - volume(far!)) / loss).toBeCloseTo(1, 1);
    }
  });

  it('is the same for a slope and its mirror image, and never flat', () => {
    for (let q = 0.05; q < 4.6; q += 0.3)
      for (let p = 0.05; p < 9.5; p += 0.45) {
        const [one, other] = [surgery(p, q), surgery(-p, q)];
        expect(one === null, `${p}, ${q}`).toBe(other === null);
        if (!one || !other) continue;
        expect(volume(one)).toBeCloseTo(volume(other), 9);
        expect(volume(one)).toBeGreaterThan(1e-3);
      }
  });
});

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
