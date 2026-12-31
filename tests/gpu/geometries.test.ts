import { float, vec4 } from 'three/tsl';
import { expect, it } from 'vitest';
import { vectors } from '../../src/engines/nodes';
import { hall, RADIUS } from '../../src/exhibits/geometries/pillars';
import {
  area,
  type Complex,
  feet,
  type Place,
  ray,
  seen,
  shifted,
  type Space,
  tangent,
} from '../../src/exhibits/geometries/model';
import type { Vec } from '../../src/maths/geometry';
import { evaluate } from './evaluate';

const SPACES: Space[] = [
  { k: 0, t: 0 },
  { k: 0, t: 0.45 },
  { k: 0.05, t: 0.5 },
  { k: 0.75, t: 0 },
  { k: 1, t: 0.5 },
  { k: -0.9, t: 0 },
  { k: -0.75, t: 0.5 },
];
const EYE: Place = { at: [-0.4, 0.5], turn: 0.3, height: 0.2 };

/** The first pillar that a ray comes near enough to, by walking along it in small steps. */
function walk(
  space: Space,
  pillars: { foot: Complex; level: number }[],
  way: number,
  u: number,
  w: number,
) {
  const reach = tangent(space.k / 4, RADIUS);
  const near = (s: number) => {
    const { at } = ray(space, way, u, w, s);
    const gaps = pillars.map(({ foot }) => {
      const p = shifted(space.k, [-foot[0], -foot[1]], at);
      return Math.hypot(...p) - reach;
    });
    const least = Math.min(...gaps);
    return { least, which: gaps.indexOf(least) };
  };
  // s falls from very large through 0 to very small as the ray goes round.
  const steps = Array.from(
    { length: 16000 },
    (_, i) => 1 / Math.tan(((i + 0.5) / 16000) * Math.PI),
  );
  const K = ((space.t * w) / u) ** 2 + space.k / 4;
  for (const [i, s] of steps.entries()) {
    if (K <= 0 && (s <= 0 || s * s + K <= 1e-4)) return null;
    const { least, which } = near(s);
    if (least > 0 || !i) continue;
    let [low, high] = [s, steps[i - 1]];
    for (let j = 0; j < 40; j++) {
      const middle = (low + high) / 2;
      if (near(middle).least > 0) high = middle;
      else low = middle;
    }
    const { at, height, far } = ray(space, way, u, w, low);
    const { foot, level } = pillars[which];
    return { which, far, level: height - level - 2 * space.t * area(space.k, foot, at) };
  }
  return null;
}

it.each([false, true])('rays meet the pillars where they stand (WebGL: %s)', async (webgl) => {
  const rays = Array.from({ length: 60 }, (_, i): Vec => {
    const way = i * 2.399;
    const w = Math.sin(i * 1.7) * 0.8;
    const u = Math.sqrt(1 - w * w);
    return [u * Math.cos(way), w, -u * Math.sin(way), 0];
  });
  const list = vectors(rays);
  let met = 0;
  for (const space of SPACES) {
    const { set, meet } = hall();
    const pillars = feet(space.k, 1.15, 2);
    set(space, EYE, pillars);
    const found = await evaluate(rays.length, webgl, (i) => {
      const hit = meet(list(i).xyz);
      return vec4(hit.found.select(float(hit.which), -1), hit.far, hit.level, 0);
    });
    const standing = pillars.map(({ foot }) => seen(space, EYE, foot));
    let wrong = 0;
    rays.forEach(([x, y, z], i) => {
      const right = walk(space, standing, Math.atan2(-z, x), Math.hypot(x, z), y);
      const [which, far, level] = found[i];
      // Of rays that only graze a pillar either may be right.
      if ((right?.which ?? -1) !== which) return wrong++;
      if (!right || right.far > 14) return;
      met++;
      expect(Math.abs(far / right.far - 1), JSON.stringify(space)).toBeLessThan(4e-3);
      expect(Math.abs(level - right.level), JSON.stringify(space)).toBeLessThan(0.012);
    });
    expect(wrong, JSON.stringify(space)).toBeLessThan(3);
  }
  expect(met).toBeGreaterThan(120);
});
