import { float, vec4 } from 'three/tsl';
import { describe, expect, it } from 'vitest';
import { BEAM, LAMP, march } from '../../src/engines/cells';
import { vectors } from '../../src/engines/nodes';
import { cellRoom } from '../../src/engines/rooms';
import { entrance } from '../../src/exhibits/universe/scene';
import { sizesOf } from '../../src/exhibits/universe/model';
import { apply, ORIGIN, sn } from '../../src/maths/geometry';
import { cell, SPACES } from '../../src/maths/spaces';
import { cellPlace, creep, directions } from '../reference';
import { evaluate } from './evaluate';

const RAYS = 512;

describe.each([
  ['WebGPU where there is one', false],
  ['WebGL 2', true],
])('on %s', (_, forceWebGL) => {
  it.each(SPACES)('rays through %s meet what a creeping ray meets', async (id) => {
    const here = cell(id);
    const { k } = here;
    const { lamp, beam, steps, start } = sizesOf(here);
    const pose = entrance(id);
    const from = apply(pose, ORIGIN);
    const places = cellPlace(here, lamp, beam);
    const ways = directions(pose, RAYS);
    const far = Math.min(start, 9);
    const towards = vectors(ways);
    const results = await evaluate(RAYS, forceWebGL, (i) => {
      const seen = vec4(0, 0, 0, 0).toVar();
      march({
        room: cellRoom(here),
        lamp: sn(k, lamp),
        beam: sn(k, beam),
        from: vec4(...from),
        towards: towards(i),
        pixel: float(1e-6),
        far,
        steps,
        meet({ kind, distance, cover }, stop) {
          seen.assign(vec4(float(kind), distance, cover, 0));
          stop();
        },
      });
      return seen;
    });
    let compared = 0;
    results.forEach(([kind, distance], i) => {
      const truth = creep(k, places, from, ways[i], far);
      // A ray that only just misses something may fall either way in 32 bits.
      const nothing = truth.kind === 'nothing';
      if (truth.graze < 2e-3 || (!nothing && truth.distance > far - 0.01)) return;
      compared++;
      const name =
        distance > far ? 'nothing' : ({ [LAMP]: 'lamp', [BEAM]: 'beam' }[kind] ?? 'nothing');
      expect([i, name]).toEqual([i, truth.kind]);
      if (!nothing) expect(Math.abs(distance - truth.distance), `ray ${i}`).toBeLessThan(1e-3);
    });
    expect(compared).toBeGreaterThan(RAYS * 0.9);
  });
});
