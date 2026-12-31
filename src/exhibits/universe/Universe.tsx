import { useRef } from 'react';
import { fromNumbers, toNumbers } from '../../maths/pose';
import { cell, type SpaceId, SPACES } from '../../maths/spaces';
import { Canvas } from '../../shell/Canvas';
import { Check, Choice, Dial, Panel, Slider } from '../../shell/controls';
import { useOptions } from '../../shell/options';
import type { ExhibitProps } from '..';
import { ABOUT, CURVATURE } from './claims';
import { CellMap, type MapHandle } from './Map';
import { lampsInSight, sizesOf } from './model';
import { enter } from './scene';

const KINDS = [
  ['Hyperbolic', -1],
  ['Flat', 0],
  ['Spherical', 1],
] as const;

/** A sight below 0 is the usual one of the space, and `at` is where you are, by six numbers. */
const START = { space: 'weeks', sight: -1, walls: false, at: '' };

export default function Universe(props: ExhibitProps) {
  const [options, set] = useOptions(START, props);
  const map = useRef<MapHandle>(null);
  const id = SPACES.find((s) => s === options.space) ?? 'weeks';
  const { k, inradius } = cell(id);
  const { far, start: usual } = sizesOf(cell(id));
  const sight = options.sight < 0 ? usual : Math.min(options.sight, far);
  const { walls } = options;
  const at = options.at.split(',').map(Number);
  const from = at.length === 6 && at.every(Number.isFinite) ? fromNumbers(k, at) : null;
  const images = lampsInSight(k, ABOUT[id].volume, sight);

  return (
    <>
      <Canvas
        key={id}
        view={{ sight, walls }}
        label={`Inside the ${ABOUT[id].name}. Arrow keys turn, W A S D move, Q and E roll.`}
        enter={(host, start) =>
          enter(host, id, from, start, (pose, still) => {
            map.current?.show(pose);
            if (still)
              set({
                at: toNumbers(k, pose)
                  .map((x) => +x.toFixed(4))
                  .join(),
              });
          })
        }
      />
      <Panel claims={[...ABOUT[id].claims, ...CURVATURE[k]]}>
        {KINDS.map(([legend, curvature]) => (
          <Choice<SpaceId>
            key={legend}
            name="space"
            legend={legend}
            options={SPACES.filter((s) => cell(s).k === curvature).map((s) => [s, ABOUT[s].name])}
            value={id}
            onChange={(space) => set({ space, sight: -1, at: '' })}
          />
        ))}
        <CellMap id={id} ref={map} />
        <Check checked={walls} onChange={(shown) => set({ walls: shown })}>
          Show the walls. The two of a colour are one.
        </Check>
      </Panel>
      <Dial note="Drag to look, scroll to fly. Every lamp is the same lamp, and every craft is yours. Light takes no time here.">
        <Slider
          label="How far you can see"
          min={0}
          max={far}
          value={sight}
          onChange={(next) => set({ sight: next })}
        >
          <span>
            <b>{(k ? sight : sight / (2 * inradius)).toFixed(1)}</b>{' '}
            {k ? 'radii of curvature' : 'widths of the cell'}
          </span>
          <span>
            On average {images < 10 ? images.toFixed(1) : Math.round(images).toLocaleString('en')}{' '}
            images of the lamp within this distance
          </span>
        </Slider>
      </Dial>
    </>
  );
}
