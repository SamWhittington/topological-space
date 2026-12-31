import { Canvas } from '../../shell/Canvas';
import { Check, Dial, Panel, Slider } from '../../shell/controls';
import { useOptions } from '../../shell/options';
import type { ExhibitProps } from '..';
import { CLAIMS } from './claims';
import { gap, wraps } from './model';
import { enter } from './scene';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const START = { m: 1, runs: !calm, notch: true };
const MOST = 3;

export default function Insulator(props: ExhibitProps) {
  const [options, set] = useOptions(START, props);
  const m = Math.min(MOST, Math.max(-MOST, options.m));
  const { runs, notch } = options;
  const [open, chern] = [gap(m), -wraps(m)];
  const closed = open < 0.02;
  return (
    <>
      <Canvas
        view={{ m, runs, notch }}
        label="A surface round a lamp, and below it a crystal in which a wave runs. Drag to go round."
        enter={enter}
      />
      <Panel claims={CLAIMS}>
        <Check checked={notch} onChange={(next) => set({ notch: next })}>
          Cut a notch in the edge of the crystal.
        </Check>
        <Check checked={runs} onChange={(next) => set({ runs: next })}>
          Let time run. The crystal is tapped at its edge again and again.
        </Check>
      </Panel>
      <Dial note="The dial changes the atoms, and moves the lamp through the surface. Gold and blue: it shines on the one side or the other.">
        <Slider
          label="Tune the crystal"
          min={-MOST}
          max={MOST}
          step={0.05}
          value={m}
          onChange={(next) => set({ m: next })}
        >
          <span>
            {closed ? 'The gap is closed' : `Chern number ${chern < 0 ? '−1' : chern + 0}`}
          </span>
          <span>
            gap <b>{(2 * open).toFixed(2)}</b>
          </span>
        </Slider>
      </Dial>
    </>
  );
}
