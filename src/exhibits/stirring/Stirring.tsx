import { Canvas } from '../../shell/Canvas';
import { Check, Choice, Dial, Panel, Slider } from '../../shell/controls';
import { useOptions } from '../../shell/options';
import type { ExhibitProps } from '..';
import { CLAIMS } from './claims';
import { MOST } from './look';
import { GROWN, type Way } from './model';
import { enter } from './scene';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const START = { way: 'braid', time: calm ? 5 : 0, runs: !calm };

const WAYS = [
  ['braid', 'All three rods, by turns'],
  ['pair', 'The left two alone'],
] as const;

export default function Stirring(props: ExhibitProps) {
  const [options, set] = useOptions(START, props);
  const way: Way = options.way === 'pair' ? 'pair' : 'braid';
  const time = Math.min(MOST, Math.max(0, options.time));
  const { runs } = options;
  const whole = Math.floor(time);

  return (
    <>
      <Canvas
        view={{ way, time, runs }}
        label="Three rods stir lacquer in a bowl. Above it their paths make a braid. Drag to go round."
        enter={(host, view) => enter(host, view, (now) => set({ time: now }))}
      />
      <Panel claims={CLAIMS}>
        <Choice
          legend="What stirs"
          options={WAYS}
          value={way}
          onChange={(next) => set({ way: next, time: 0 })}
        />
      </Panel>
      <Dial note="Above the bowl, height is time gone by: the rods show where they have been.">
        <Slider
          label="Stir"
          min={0}
          max={MOST}
          value={time}
          onChange={(next) => set({ time: next, runs: false })}
        >
          <span>
            <b>{whole}</b> {whole === 1 ? 'exchange' : 'exchanges'}
          </span>
          <span>
            a thread is <b>{GROWN[way][whole].toLocaleString('en')}</b> times as long
          </span>
        </Slider>
        <Check checked={runs} onChange={(next) => set({ runs: next })}>
          Let it stir
        </Check>
      </Dial>
    </>
  );
}
