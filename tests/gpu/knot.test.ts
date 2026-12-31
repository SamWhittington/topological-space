import { float, int, vec4 } from 'three/tsl';
import { describe, expect, it } from 'vitest';
import { evaluate } from './evaluate';
import { trace } from '../../src/exhibits/surgery/look';
import { BEAM, fill, UNFILLED } from '../../src/exhibits/surgery/model';
import { ENTRANCE } from '../../src/exhibits/surgery/scene';
import { BEAM as BEAM_MET, PILLAR } from '../../src/engines/cells';
import { vectors } from '../../src/engines/nodes';
import { apply, ORIGIN } from '../../src/maths/geometry';
import { creep, directions, knotPlaces } from '../reference';

const RAYS = 512;
const FAR = 3.5;

describe.each([
  ['WebGPU where there is one', false],
  ['WebGL 2', true],
])('inside the figure-eight knot, on %s', (_, forceWebGL) => {
  it.each([UNFILLED, { p: 5, q: 1 }, { p: 5, q: 2 }, { p: -6.3, q: 1.4 }])(
    'light meets what a creeping ray meets, for the slope $p, $q',
    async (slope) => {
      const filled = fill(slope)!;
      const ways = directions(ENTRANCE.pose, RAYS);
      const from = apply(ENTRANCE.pose, ORIGIN);
      const towards = vectors(ways);
      const { through, set } = trace();
      set(filled);
      const results = await evaluate(RAYS, forceWebGL, (i) => {
        const seen = vec4(0, 0, 0, 0).toVar();
        through(int(ENTRANCE.room), () => ({
          from: vec4(...from),
          towards: towards(i),
          pixel: float(1e-6),
          far: FAR,
          meet({ kind, distance }, stop) {
            seen.assign(vec4(float(kind), distance, 0, 0));
            stop();
          },
        }));
        return seen;
      });
      const places = knotPlaces(filled.both, filled.radius, BEAM);
      let compared = 0;
      results.forEach(([kind, distance], i) => {
        const truth = creep(-1, places, from, ways[i], FAR, ENTRANCE.room);
        const nothing = truth.kind === 'nothing';
        if (truth.graze < 2e-3 || (!nothing && truth.distance > FAR - 0.01)) return;
        compared++;
        const name =
          distance > FAR
            ? 'nothing'
            : ({ [PILLAR]: 'pillar', [BEAM_MET]: 'beam' }[kind] ?? 'nothing');
        expect([i, name]).toEqual([i, truth.kind]);
        if (!nothing) expect(Math.abs(distance - truth.distance), `ray ${i}`).toBeLessThan(1e-3);
      });
      expect(compared).toBeGreaterThan(RAYS * 0.85);
    },
  );
});
