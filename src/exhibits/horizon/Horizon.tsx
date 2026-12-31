import { Canvas } from '../../shell/Canvas';
import { Check, Dial, Panel, Slider } from '../../shell/controls';
import { useOptions } from '../../shell/options';
import type { ExhibitProps } from '..';
import { CLAIMS } from './claims';
import { LAST, reachable, roomAt, visible } from './model';
import { enter } from './scene';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const START = { time: 0, runs: !calm, speed: 0, marks: false };

const count = (n: number) => (n < 10 ? n.toFixed(1) : Math.round(n).toLocaleString('en'));

export default function Horizon(props: ExhibitProps) {
  const [options, set] = useOptions(START, props);
  const time = Math.min(LAST, Math.max(0, options.time));
  const speed = Math.min(0.99, Math.max(0, options.speed));
  const { runs, marks } = options;
  const room = roomAt(time);
  return (
    <>
      <Canvas
        view={{ time, runs, speed, marks }}
        label="A sky of galaxies in de Sitter space. Arrow keys turn, W A S D move, Q and E roll."
        enter={(host, view) =>
          enter(host, view, (now) => set({ time: now, ...(now >= LAST && { runs: false }) }))
        }
      />
      <Panel claims={CLAIMS}>
        <Slider
          label="Your own speed, ahead"
          min={0}
          max={0.99}
          value={speed}
          onChange={(next) => set({ speed: next })}
        >
          <span>
            <b>{(speed * 100).toFixed(0)}%</b> of the speed of light
          </span>
        </Slider>
        <Check checked={marks} onChange={(next) => set({ marks: next })}>
          Mark in violet what you can never reach again.
        </Check>
      </Panel>
      <Dial note="The galaxies rest; the space between them grows. At the end only your own is left, and the last red traces of the others.">
        <Slider
          label="Time"
          min={0}
          max={LAST}
          value={time}
          onChange={(next) => set({ time: next, runs: false })}
        >
          <span>
            <b>{time.toFixed(1)}</b> Hubble times
          </span>
          <span>
            Light of {count(visible(room))} galaxies has reached you; {count(reachable(room))} can
            still be reached
          </span>
        </Slider>
        <Check
          checked={runs}
          onChange={(next) => set({ runs: next, ...(time >= LAST && { time: 0 }) })}
        >
          Let time run
        </Check>
      </Dial>
    </>
  );
}
