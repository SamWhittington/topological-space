import { Canvas } from '../../shell/Canvas';
import { Dial, Panel, Slider } from '../../shell/controls';
import { useOptions } from '../../shell/options';
import type { ExhibitProps } from '..';
import { CLAIMS } from './claims';
import { slowed } from './model';
import { enter, HIGHEST, LOWEST } from './scene';

const START = { height: 0.9 };

export default function Blackhole(props: ExhibitProps) {
  const [options, set] = useOptions(START, props);
  const height = Math.min(HIGHEST, Math.max(LOWEST, options.height));
  return (
    <>
      <Canvas
        view={{ height }}
        label="Hovering outside a black hole, inside a hall whose walls are glued. Arrow keys turn, W A S D move, Q and E roll."
        enter={(host, view) => enter(host, view, (now) => set({ height: now }))}
      />
      <Panel claims={CLAIMS}>
        <p>
          The black sky is the hole. Below, in blue, is the edge of space, which we take to be a
          mirror. Every wall is a door: you come in again on the other side.
        </p>
      </Panel>
      <Dial note="All frames burn alike. What you see of them is how much slower or faster time runs there than where you are.">
        <Slider
          label="Hover nearer to the horizon"
          min={LOWEST}
          max={HIGHEST}
          value={height}
          onChange={(next) => set({ height: next })}
        >
          <span>
            While a second passes here, <b>{(1 / slowed(height, LOWEST)).toFixed(1)}</b> pass at the
            start of the dial.
          </span>
        </Slider>
      </Dial>
    </>
  );
}
