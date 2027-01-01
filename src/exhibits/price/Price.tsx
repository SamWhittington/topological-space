import { Canvas } from '../../shell/Canvas';
import { Check, Choice, Dial, Panel, Slider } from '../../shell/controls';
import { Lesson } from '../../shell/Lesson';
import { calm } from '../../shell/motion';
import { useOptions, within } from '../../shell/options';
import type { ExhibitProps } from '..';
import { CLAIMS } from './claims';
import { lesson } from './lesson';
import { evenly, length, MOST, price, read, shadow, wires, write } from './model';
import { enter } from './scene';

const START = { step: 0, sites: write(evenly(3)), turn: 0.07, runs: !calm };
const PEOPLE = Array.from({ length: MOST - 1 }, (_, i) => `${i + 2}`);

export default function Price(props: ExhibitProps) {
  const [options, set] = useOptions(START, props);
  const sites = read(options.sites) ?? evenly(3);
  const turn = within(options.turn, 0, 0.5);
  const { runs } = options;
  const [low, high] = shadow(sites, 2 * Math.PI * turn);
  const cost = price(sites);
  return (
    <>
      <Canvas
        view={{ sites: write(sites), turn, runs }}
        label="People on a round floor, the shadows they throw, and a curtain that is higher where the shadow is longer. Drag a person to move them, drag elsewhere to go round."
        enter={(host, view) => enter(host, view, set)}
      />
      <Panel
        claims={CLAIMS}
        lesson={
          <Lesson
            chapter={2}
            steps={lesson({ sites, turn })}
            step={options.step}
            onStep={(step, next) => set({ ...next, step })}
            next={{ id: 'tables', title: 'Same ranks, different price' }}
          />
        }
      >
        <Choice
          legend="People"
          row
          options={PEOPLE.map((n) => [n, n] as const)}
          value={`${sites.length}`}
          onChange={(n) => set({ sites: write(evenly(Number(n))) })}
        />
      </Panel>
      <Dial note="All for one shared bit, with lengths in units of the first triangle’s sides.">
        <Slider
          label="Turn the light"
          min={0}
          max={0.5}
          value={turn}
          onChange={(next) => set({ turn: next, runs: false })}
        >
          <span>
            this shadow <b>{(high - low).toFixed(3)}</b>
          </span>
          <span>
            average × π/2 = half the band = <b>{cost.toFixed(3)}</b>
          </span>
          <span>
            wires from person to person <b>{length(sites, wires(sites)).toFixed(3)}</b>
          </span>
        </Slider>
        <Check checked={runs} onChange={(next) => set({ runs: next })}>
          Let it turn
        </Check>
      </Dial>
    </>
  );
}
