import { Canvas } from '../../shell/Canvas';
import { Check, Dial, Panel, Slider } from '../../shell/controls';
import { useOptions } from '../../shell/options';
import type { ExhibitProps } from '..';
import { CLAIMS } from './claims';
import { enter, ROUND } from './scene';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const START = { time: calm ? 0.9 : 0, runs: !calm, off: 0.6, honeycomb: true };
const FARTHEST = 1.6;

export default function Mirror(props: ExhibitProps) {
  const [options, set] = useOptions(START, props);
  const time = Math.min(ROUND, Math.max(0, options.time));
  const off = Math.min(FARTHEST, Math.max(0, options.off));
  const { runs, honeycomb } = options;
  return (
    <>
      <Canvas
        view={{ time, runs, off, honeycomb }}
        label="Fireworks in a ball that holds all of anti-de Sitter space. Drag to go round it."
        enter={(host, view) => enter(host, view, (now) => set({ time: now }))}
      />
      <Panel claims={CLAIMS}>
        <Slider
          label="Where they are thrown, from the middle"
          min={0}
          max={FARTHEST}
          value={off}
          onChange={(next) => set({ off: next })}
        >
          <span>
            <b>{off.toFixed(1)}</b> radii of curvature
          </span>
        </Slider>
        <Check checked={honeycomb} onChange={(next) => set({ honeycomb: next })}>
          Show the honeycomb. All its cells are of one size.
        </Check>
      </Panel>
      <Dial note="Sparks of four speeds and a flash of light set out together. The glass is infinitely far away, and yet everything comes back at once.">
        <Slider
          label="Time"
          min={0}
          max={ROUND}
          value={time}
          onChange={(next) => set({ time: next, runs: false })}
        >
          <span>
            <b>{(time / Math.PI).toFixed(2)} π</b> on a clock in the middle
          </span>
        </Slider>
        <Check checked={runs} onChange={(next) => set({ runs: next })}>
          Let time run
        </Check>
      </Dial>
    </>
  );
}
