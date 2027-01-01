import { Canvas } from '../../shell/Canvas';
import { Check, Dial, Panel, Slider } from '../../shell/controls';
import { useOptions, within } from '../../shell/options';
import type { ExhibitProps } from '..';
import { CLAIMS } from './claims';
import { generators, letters, sum } from './model';
import { enter, LOOPS, MOST_TWIST } from './scene';
import { calm } from '../../shell/motion';

const START = { belt: 1.925, twist: 0, only: -1, runs: !calm };

export default function Loops(props: ExhibitProps) {
  const [options, set] = useOptions(START, props);
  const belt = within(options.belt, 0.8, 3.4);
  const twist = within(options.twist, -MOST_TWIST, MOST_TWIST);
  const only = Math.round(within(options.only, -1, LOOPS.length - 1));
  const { runs } = options;
  const shown = LOOPS[only];
  return (
    <>
      <Canvas
        view={{ belt, twist, only, runs }}
        label="A weaving of light in a disc: the loops of a torus, unrolled. Drag to go round."
        enter={(host, view) => enter(host, view, (now) => set({ twist: now }))}
      />
      <Panel claims={CLAIMS}>
        <Slider
          label="Length of one loop"
          min={0.8}
          max={3.4}
          value={belt}
          onChange={(next) => set({ belt: next })}
        >
          <span>
            <b>{belt.toFixed(2)}</b>: along it the torus is cut and twisted
          </span>
        </Slider>
        <Slider
          label="Show one loop alone"
          min={-1}
          max={LOOPS.length - 1}
          step={1}
          value={only}
          onChange={(next) => set({ only: next })}
        >
          <span>
            {shown
              ? `${Math.abs(shown.p)} times one way${shown.p < 0 ? ' backwards' : ''}, ${shown.q} times the other`
              : 'all of them'}
          </span>
        </Slider>
      </Panel>
      <Dial note="Every loop has one light, and all run equally fast: the longer the loop, the rarer its light. Short loops shine brightest. A whole turn would give the same torus again, with other names for its loops.">
        <Slider
          label="Twist the torus"
          min={-MOST_TWIST}
          max={MOST_TWIST}
          value={twist}
          onChange={(next) => set({ twist: next, runs: false })}
        >
          <span>
            <b>{twist.toFixed(2)}</b> of a turn
          </span>
          <span>
            the {LOOPS.length} shown add up to{' '}
            <b>{sum(LOOPS, letters(generators(belt, twist * belt))).toFixed(4)}</b>; all would give
            ½
          </span>
        </Slider>
        <Check checked={runs} onChange={(next) => set({ runs: next })}>
          Let it run
        </Check>
      </Dial>
    </>
  );
}
