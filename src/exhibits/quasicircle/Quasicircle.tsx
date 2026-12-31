import { Canvas } from '../../shell/Canvas';
import { Check, Dial, Panel, Slider } from '../../shell/controls';
import { useOptions } from '../../shell/options';
import type { ExhibitProps } from '..';
import { CLAIMS } from './claims';
import { enter, traceAt } from './scene';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const START = { bend: calm ? 0.7 : 0, runs: !calm, sheet: true };

export default function Quasicircle(props: ExhibitProps) {
  const [options, set] = useOptions(START, props);
  const bend = Math.min(1, Math.max(0, options.bend));
  const { runs, sheet } = options;
  return (
    <>
      <Canvas
        view={{ bend, runs, sheet }}
        label="A curve of light on a ball, and a folded sheet inside. Drag to go round."
        enter={(host, view) => enter(host, view, (now) => set({ bend: now }))}
      />
      <Panel claims={CLAIMS}>
        <Check checked={sheet} onChange={(next) => set({ sheet: next })}>
          Hang the sheet inside the ball.
        </Check>
      </Panel>
      <Dial note="Two maps of the sphere make the whole curve. The dial changes both alike; the number is the trace of their matrices, the sum along the diagonal.">
        <Slider
          label="Bend the circle"
          min={0}
          max={1}
          value={bend}
          onChange={(next) => set({ bend: next, runs: false })}
        >
          <span>
            <b>
              {bend === 0
                ? 'A round circle'
                : bend === 1
                  ? 'The gasket of Apollonius'
                  : 'A quasicircle'}
            </b>
          </span>
          <span>{traceAt(bend).toFixed(3)}</span>
        </Slider>
        <Check checked={runs} onChange={(next) => set({ runs: next })}>
          Let it bend
        </Check>
      </Dial>
    </>
  );
}
