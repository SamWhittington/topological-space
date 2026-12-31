import { vec4 } from 'three/tsl';
import { expect, it } from 'vitest';
import { vectors } from '../../src/engines/nodes';
import { frame, phaseAt, surface } from '../../src/exhibits/eversion/model';
import { moving } from '../../src/exhibits/eversion/surface';
import type { Vec } from '../../src/maths/geometry';
import { evaluate } from './evaluate';

it.each([2, 3])('the eversion of symmetry %d is drawn where its formula says', async (n) => {
  const points = Array.from({ length: 120 }, (_, i): Vec => [
    (((i * 0.618) % 1) - 0.5) * 3.139,
    i * 0.83,
    0,
    0,
  ]);
  const list = vectors(points);
  for (const time of [-1, -0.9, -0.7, -0.5, -0.2, 0, 0.3, 0.55, 0.77, 0.95]) {
    const { at, set } = moving();
    const box = frame(n, time);
    set(n, phaseAt(time), box);
    const found = await evaluate(points.length, false, (i) => vec4(at(list(i).x, list(i).y), 1));
    points.forEach(([latitude, longitude], i) => {
      const [x, y, z] = surface(n, phaseAt(time), latitude, longitude);
      [x, y, z - box.middle].forEach((c, j) =>
        expect(found[i][j], `time ${time}, point ${i}`).toBeCloseTo(c / box.size, 2),
      );
    });
  }
});
