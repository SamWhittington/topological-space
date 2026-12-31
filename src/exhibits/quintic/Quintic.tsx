import { Canvas } from '../../shell/Canvas';
import { Check, Dial, Panel, Slider } from '../../shell/controls';
import { useOptions } from '../../shell/options';
import type { ExhibitProps } from '..';
import { CLAIMS } from './claims';
import { MOST } from './look';
import { genus } from './model';
import { enter } from './scene';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const START = { degree: 5, turn: 0.8, runs: !calm, glass: true };

const within = (x: number, low: number, high: number) => Math.min(high, Math.max(low, x));

export default function Quintic(props: ExhibitProps) {
  const [options, set] = useOptions(START, props);
  const degree = Math.round(within(options.degree, 2, MOST));
  const turn = within(options.turn, 0, 2 * Math.PI);
  const { runs, glass } = options;
  return (
    <>
      <Canvas
        view={{ degree, turn, runs, glass }}
        label="A slice of a Calabi–Yau space in coloured glass. Drag to go round it."
        enter={(host, view) => enter(host, view, (now) => set({ turn: now }))}
      />
      <Panel claims={CLAIMS}>
        <Slider
          label="Degree of the equation"
          min={2}
          max={MOST}
          step={1}
          value={degree}
          onChange={(next) => set({ degree: next })}
        >
          <span>
            z<sup>{degree}</sup> + w<sup>{degree}</sup> = 1
          </span>
          <span>
            <b>{genus(degree)}</b> {genus(degree) === 1 ? 'handle' : 'handles'}
          </span>
        </Slider>
        <Check checked={glass} onChange={(next) => set({ glass: next })}>
          Of glass, to see through it.
        </Check>
      </Panel>
      <Dial note="Each petal belongs to a pair of roots of 1, of the degree of the equation. Where petals seem to cut through one another, they are apart in the fourth dimension.">
        <Slider
          label="Turn the fourth dimension into view"
          min={0}
          max={2 * Math.PI}
          value={turn}
          onChange={(next) => set({ turn: next, runs: false })}
        >
          <span>
            <b>{Math.round((turn * 180) / Math.PI)}°</b>
          </span>
        </Slider>
        <Check checked={runs} onChange={(next) => set({ runs: next })}>
          Let it turn
        </Check>
      </Dial>
    </>
  );
}
