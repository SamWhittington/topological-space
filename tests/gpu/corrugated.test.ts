import { float, vec4 } from 'three/tsl';
import { expect, it } from 'vitest';
import { vectors } from '../../src/engines/nodes';
import { folded, slopes } from '../../src/exhibits/corrugated/model';
import { waves } from '../../src/exhibits/corrugated/waves';
import type { Vec } from '../../src/maths/geometry';
import { evaluate } from './evaluate';

it.each([false, true])('waves are drawn where their formula says (WebGL: %s)', async (webgl) => {
  const points = Array.from({ length: 100 }, (_, i): Vec => [
    (i * 0.7548) % 1,
    (i * 0.5698) % 1,
    0,
    0,
  ]);
  const list = vectors(points);
  for (const steps of [1, 1.6, 2, 3]) {
    const shares = [0, 1, 2].map((i) => float(Math.min(1, Math.max(0, steps - i))));
    const found = await evaluate(points.length, webgl, (i) =>
      vec4(waves(shares).surface(list(i).xy), 0),
    );
    const f = folded(Math.min(2, steps));
    points.forEach(([x, y], i) =>
      f(x, y).forEach((c, j) =>
        expect(Math.abs(found[i][j] - c), `${steps}: ${x}, ${y}`).toBeLessThan(1e-4),
      ),
    );
    if (steps < 2) continue;
    const leaning = await evaluate(points.length, webgl, (i) =>
      vec4(waves(shares).normals(list(i).xy, float(steps === 3 ? 1 : 0))[1], 0),
    );
    // The normals leave out what is small where waves are many: a few degrees.
    const right = folded(steps);
    let sum = 0;
    points.forEach(([x, y], i) => {
      const [a, b] = slopes(right, x, y, 1e-6);
      const n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      sum += n.reduce((s, c, j) => s + c * leaning[i][j], 0) / Math.hypot(...n);
    });
    expect(sum / points.length).toBeGreaterThan(0.985);
  }
});
