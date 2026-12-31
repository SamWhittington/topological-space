import { Canvas } from '../../shell/Canvas';
import { Check, Dial, Panel, Slider } from '../../shell/controls';
import { useOptions } from '../../shell/options';
import type { ExhibitProps } from '..';
import { CLAIMS } from './claims';
import { CHANGES } from './model';
import { enter } from './scene';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const START = { time: 0, runs: !calm };
const NAMES = [
  'The knot 7₁ and its mirror image, tied in one rope',
  'After one change',
  'After two, drawn anew',
  'After three, drawn anew',
  'After four: the knot 12n412',
  'After five: no knot is left',
];

export default function Moves(props: ExhibitProps) {
  const [options, set] = useOptions(START, props);
  const time = Math.min(CHANGES.length, Math.max(0, options.time));
  const { runs } = options;
  const done = Math.floor(time);
  return (
    <>
      <Canvas
        view={{ time, runs }}
        label="A knotted rope over black glass. Drag to go round it."
        enter={(host, view) => enter(host, view, (now) => set({ time: now }))}
      />
      <Panel claims={CLAIMS}>
        <p>
          Either knot alone needs three changes. Six were expected for both together, until five
          were found to do.
        </p>
      </Panel>
      <Dial note="Where the rope glows, it is about to pass through itself.">
        <Slider
          label="Let the rope pass through itself"
          min={0}
          max={CHANGES.length}
          value={time}
          onChange={(next) => set({ time: next, runs: false })}
        >
          <span>
            <b>{NAMES[done]}</b>
          </span>
          <span>
            {done} of {CHANGES.length}
          </span>
        </Slider>
        <Check checked={runs} onChange={(next) => set({ runs: next })}>
          Let it run
        </Check>
      </Dial>
    </>
  );
}
