import { Canvas } from '../../shell/Canvas';
import { Check, Choice, Dial, Panel, Slider } from '../../shell/controls';
import { useOptions } from '../../shell/options';
import type { ExhibitProps } from '..';
import { CLAIMS } from './claims';
import { enter } from './scene';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const START = { time: calm ? -0.25 : -1, runs: !calm, symmetry: '2', cut: 0, ribbons: false };

const WAYS = [
  ['2', 'Twofold: with the fewest events'],
  ['3', 'Threefold: through Boy’s surface'],
] as const;

const within = (x: number, low: number, high: number) => Math.min(high, Math.max(low, x));

export default function Eversion(props: ExhibitProps) {
  const [options, set] = useOptions(START, props);
  const time = within(options.time, -1, 1);
  const cut = within(options.cut, 0, 0.95);
  const way = options.symmetry === '3' ? '3' : '2';
  const { runs, ribbons } = options;
  return (
    <>
      <Canvas
        view={{ time, runs, symmetry: Number(way), cut, ribbons }}
        label="A sphere that turns inside out. Drag to go round it, scroll to go into it."
        enter={(host, view) => enter(host, view, (now) => set({ time: now }))}
      />
      <Panel claims={CLAIMS}>
        <Choice
          legend="Symmetry"
          options={WAYS}
          value={way}
          onChange={(symmetry) => set({ symmetry })}
        />
        <Slider
          label="Cut it open"
          min={0}
          max={0.95}
          value={cut}
          onChange={(next) => set({ cut: next })}
        />
        <Check checked={ribbons} onChange={(next) => set({ ribbons: next })}>
          Leave only ribbons, to see through it.
        </Check>
      </Panel>
      <Dial note="Gold is outside at first, and blue at the end. Nothing is torn and nothing is creased; it only passes through itself.">
        <Slider
          label="Turn it inside out"
          min={-1}
          max={1}
          value={time}
          onChange={(next) => set({ time: next, runs: false })}
        >
          <span>
            <b>{Math.round(50 * (time + 1))}%</b> of the way
          </span>
        </Slider>
        <Check checked={runs} onChange={(next) => set({ runs: next })}>
          Let it go to and fro
        </Check>
      </Dial>
    </>
  );
}
