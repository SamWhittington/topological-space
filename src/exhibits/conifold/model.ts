/**
 * The space z1^2 + z2^2 + z3^2 + z4^2 = e in four complex dimensions, which is how a Calabi-Yau space looks where
 * it is about to pinch. With z = x + i y and e > 0 it says |x|^2 = e + |y|^2, and that y is at right angles to x.
 * So at the distance t = |y| lie a 3-sphere of radius sqrt(e + t^2) and, on it, a 2-sphere of radius t.
 * At e = 0 both end in one point. That can also be opened by putting a 2-sphere of radius a in its place: then
 * the radii are t and sqrt(a^2 + t^2).
 */
export interface Shape {
  /** The radius that the 3-sphere keeps in the middle, and that of the 2-sphere. One of them is zero. */
  three: number;
  two: number;
}

/** For a dial from -1, where the 3-sphere is open, through 0 to 1, where the 2-sphere is. */
export const shapeAt = (dial: number): Shape => ({
  three: Math.max(0, -dial),
  two: Math.max(0, dial),
});

/** The radii of both spheres at the distance t from the middle. */
export const radii = ({ three, two }: Shape, t: number) => ({
  three: Math.hypot(three, t),
  two: Math.hypot(two, t),
});

/**
 * Two slices of three real dimensions, in which a circle stands for each sphere. In the one x1, x2 and y3 change,
 * in the other x1, y2 and y3; the points are given as x1, x2 or y2, y3.
 */
export function slice(kind: 'three' | 'two', { three, two }: Shape, t: number, angle: number) {
  const far = Math.hypot(three, two);
  const [c, s] = [Math.cos(angle), Math.sin(angle)];
  // Along its axis a sheet begins where the other sphere ends.
  if (kind === 'three') {
    const r = Math.hypot(three, t);
    return [r * c, r * s, Math.sign(t) * Math.hypot(t, three ? 0 : far)] as const;
  }
  const r = Math.hypot(two, t);
  return [Math.sign(t) * Math.hypot(t, two ? 0 : far), r * c, r * s] as const;
}
