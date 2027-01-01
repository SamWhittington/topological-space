import { useMemo } from 'react';
import { Canvas } from '../../shell/Canvas';
import { Check, Dial, Panel, Slider } from '../../shell/controls';
import { useOptions } from '../../shell/options';
import type { ExhibitProps } from '..';
import { CLAIMS } from './claims';
import { error, WAVES } from './model';
import { enter } from './scene';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const START = { steps: calm ? 3 : 0, runs: !calm };
const NAMES = [
  'The round torus, far too small',
  'The first waves',
  'Waves over waves',
  'Waves over waves over waves',
];

export default function Corrugated(props: ExhibitProps) {
  const [options, set] = useOptions(START, props);
  const steps = Math.min(WAVES.length, Math.max(0, options.steps));
  const { runs } = options;
  const shown = Math.round(steps * 20) / 20;
  const off = useMemo(() => error(shown, 60).mean, [shown]);
  return (
    <>
      <Canvas
        view={{ steps, runs }}
        label="A torus covered with waves over waves. Drag to go round it, scroll to go near."
        enter={(host, view) => enter(host, view, (now) => set({ steps: now }))}
      />
      <Panel claims={CLAIMS}>
        <p>
          This is nearly a flat square, glued to itself on all four sides. The bright lines on it
          were straight and equally far apart.
        </p>
      </Panel>
      <Dial note="Go near: finer waves appear, down to the third set.">
        <Slider
          label="Lay on the waves"
          min={0}
          max={WAVES.length}
          value={steps}
          onChange={(next) => set({ steps: next, runs: false })}
        >
          <span>
            <b>{NAMES[Math.ceil(steps)]}</b>
          </span>
          <span>
            in the worst direction off by <b>{Math.round(100 * off)}%</b>
          </span>
        </Slider>
        <Check checked={runs} onChange={(next) => set({ runs: next })}>
          Let the waves rise
        </Check>
      </Dial>
    </>
  );
}
