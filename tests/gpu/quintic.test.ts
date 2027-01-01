import { float } from 'three/tsl';
import { expect, it } from 'vitest';
import { petal } from '../../src/exhibits/quintic/look';
import { patch, shadow } from '../../src/exhibits/quintic/model';
import { vectors } from '../../src/engines/nodes';
import type { Vec } from '../../src/maths/geometry';
import { evaluate } from './evaluate';

it.each([false, true])('petals are drawn where their formula says (WebGL: %s)', async (webgl) => {
  for (const [n, turn] of [
    [3, 0.4],
    [5, 2.2],
    [8, 5],
  ]) {
    const points = Array.from({ length: 150 }, (_, i): Vec => [
      // Every fifth on an edge of its petal.
      [0, Math.PI / 2, ...Array<number>(8).fill(((i * 0.618) % 1) * (Math.PI / 2))][i % 10],
      ((i * 0.377) % 1) * 2 - 1,
      i % (n * n),
      0,
    ]);
    const list = vectors(points);
    const found = await evaluate(points.length, webgl, (i) =>
      petal(float(n), float(turn), list(i).z)(list(i).x, list(i).y),
    );
    points.forEach(([a, b, which], i) => {
      const right = shadow(patch(n, Math.floor(which / n), which % n, a, b), turn);
      right.forEach((x, j) => expect(found[i][j], `petal ${which} of ${n}`).toBeCloseTo(x, 3));
    });
  }
});
