/** A piece of a minimal surface as a geometry: F in two attributes, so that it can turn in the shader. */
import { BufferGeometry, Float32BufferAttribute } from 'three/webgpu';
import type { Family } from './model';

/** Beyond this many times the reach nothing is drawn, not even to be cut off. */
const MARGIN = 1.6;

export function mesh({ steps: [m, n], at, curve, normal, reach, scale }: Family): BufferGeometry {
  const lists = { position: [], conjugate: [], normal: [], place: [] } as Record<string, number[]>;
  const [index, wide]: number[][] = [[], []];
  for (let i = 0; i <= m; i++)
    for (let j = 0; j <= n; j++) {
      // Not quite at the ends, where F may be infinite.
      const [s, t] = [i / m, j / n].map((x) => Math.min(1 - 1e-4, Math.max(1e-4, x)));
      const w = at(s, t);
      const f = curve(w);
      const distance = Math.hypot(f[0][0], f[1][0]);
      lists.position.push(...f.map(([re]) => re * scale));
      lists.conjugate.push(...f.map(([, im]) => im * scale));
      lists.normal.push(...normal(w));
      lists.place.push(s, t, reach < Infinity ? distance / reach : 0);
      wide.push(distance);
      if (i === m || j === n) continue;
      const a = i * (n + 1) + j;
      index.push(a, a + n + 1, a + 1, a + n + 1, a + n + 2, a + 1);
    }
  const geometry = new BufferGeometry();
  for (const [name, list] of Object.entries(lists))
    geometry.setAttribute(name, new Float32BufferAttribute(list, 3));
  const near = (k: number) => wide[k] < reach * MARGIN;
  const kept = [];
  for (let k = 0; k < index.length; k += 3) {
    const corners = index.slice(k, k + 3);
    if (corners.every(near)) kept.push(...corners);
  }
  geometry.setIndex(kept);
  return geometry;
}
