import { Canvas } from '../../shell/Canvas';
import { Check, Dial, Panel, Slider } from '../../shell/controls';
import { useOptions } from '../../shell/options';
import type { ExhibitProps } from '..';
import { CLAIMS } from './claims';
import { excess, JUMP, waist } from './model';
import { enter, FARTHEST, NEAREST } from './scene';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const START = { distance: 0.6, along: 0, runs: !calm };

const within = (x: number, low: number, high: number) => Math.min(high, Math.max(low, x));

export default function Entanglement(props: ExhibitProps) {
  const [options, set] = useOptions(START, props);
  const distance = within(options.distance, NEAREST, FARTHEST);
  const along = within(options.along, -1, 1);
  const { runs } = options;
  const thin = waist(distance);
  const more = thin === null ? null : excess(thin);
  return (
    <>
      <Canvas
        view={{ distance, along, runs }}
        label="Two regions on the edge of a ball, and the films they span. Drag to go round."
        enter={(host, view) => enter(host, view, (now) => set({ distance: now }))}
      />
      <Panel claims={CLAIMS}>
        <Slider
          label="Move both along"
          min={-1}
          max={1}
          value={along}
          onChange={(next) => set({ along: next })}
        >
          <span>
            One region swells and the other shrinks, but what the tube saves stays the same: it is a
            motion of the space.
          </span>
        </Slider>
      </Panel>
      <Dial note="The film that shines is the smaller one. The faint lines show its rival, where there is one. Areas are in units of the radius of curvature squared.">
        <Slider
          label="Distance between the sheets"
          min={NEAREST}
          max={FARTHEST}
          value={distance}
          onChange={(next) => set({ distance: next, runs: false })}
        >
          <span>
            <b>{distance < JUMP ? 'Joined' : 'Apart'}</b>
          </span>
          <span>
            {more === null
              ? 'no tube can join them'
              : more < 0
                ? `saves an area of ${(-more).toFixed(2)}`
                : `a tube would cost ${more.toFixed(2)} more`}
          </span>
        </Slider>
        <Check checked={runs} onChange={(next) => set({ runs: next })}>
          Let them move
        </Check>
      </Dial>
    </>
  );
}
