import { float, vec4 } from 'three/tsl';
import { expect, it } from 'vitest';
import { vectors } from '../../src/engines/nodes';
import { hall } from '../../src/exhibits/tower/hall';
import {
  gap,
  home,
  on,
  type Pair,
  type Square,
  type State,
  stepped,
  type Tower,
  tower,
} from '../../src/exhibits/tower/model';
import type { Vec } from '../../src/maths/geometry';
import { evaluate } from './evaluate';

const TOWERS: Square[] = [
  [2, 1, 1, 1],
  [1, 1, 0, 1],
  [0, -1, 1, 0],
  [-3, 1, -1, 0],
  [5, 2, 2, 1],
];
const EYE: [Pair, number] = [[0.5, 0.35], 0.3];
const LONG = 5;

/** Where a ray meets the first beam, in small steps. */
function walk(space: Tower, [x, y, w]: Vec): number {
  let state: State = { at: EYE[0], z: EYE[1], way: [x, y, w] };
  const h = 0.004;
  for (let far = 0; far < LONG; far += h) {
    if (gap(space, state.at, state.z) < 0) return far;
    const { at, z, way } = stepped(space.M, state, h);
    const back = home(space, at, z);
    state = { at: back.at, z: back.z, way: [...on(back.turn, [way[0], way[1]]), way[2]] };
  }
  return LONG;
}

it.each([false, true])(
  'rays meet the beams of the tower where they stand (WebGL: %s)',
  async (webgl) => {
    const rays = Array.from({ length: 70 }, (_, i): Vec => {
      const w = Math.sin(i * 1.7) * 0.95;
      const u = Math.sqrt(1 - w * w);
      return [u * Math.cos(i * 2.399), u * Math.sin(i * 2.399), w, 0];
    });
    const list = vectors(rays);
    const { meet, set } = hall();
    let met = 0;
    for (const A of TOWERS) {
      const space = tower(A);
      const { at, z } = home(space, ...EYE);
      set(space, at, z);
      const nothing = () => undefined;
      const found = await evaluate(rays.length, webgl, (i) => {
        const hit = meet(list(i).xyz, float(0), nothing, nothing);
        return vec4(float(hit.kind), hit.far, 0, 0);
      });
      let wrong = 0;
      rays.forEach((ray, i) => {
        const right = walk(space, ray);
        if (right === LONG) return;
        met++;
        if (found[i][0] < 0 || Math.abs(found[i][1] - right) > 0.02) wrong++;
      });
      // Rays that only graze a beam may go either way.
      expect(wrong, A.join()).toBeLessThan(3);
    }
    expect(met).toBeGreaterThan(100);
  },
);
