import { Canvas } from '../../shell/Canvas';
import { Check, Choice, Dial, Panel, Slider } from '../../shell/controls';
import { Lesson } from '../../shell/Lesson';
import { calm } from '../../shell/motion';
import { useOptions, within } from '../../shell/options';
import type { ExhibitProps } from '..';
import { CLAIMS } from './claims';
import { lesson, TURNING } from './lesson';
import {
  evenly,
  length,
  MOST,
  moved,
  type Point,
  price,
  read,
  shadow,
  wires,
  write,
} from './model';
import styles from './price.module.css';
import { enter, NAMES } from './scene';

const START = { step: 0, sites: write(evenly(3)), turn: 0.07, runs: !calm, turned: 0 };
/** How far an arrow key moves somebody. */
const PACE = 0.05;
const KEYS: Record<string, Point> = {
  ArrowLeft: [-PACE, 0],
  ArrowRight: [PACE, 0],
  ArrowDown: [0, -PACE],
  ArrowUp: [0, PACE],
};
const PEOPLE = Array.from({ length: MOST - 1 }, (_, i) => `${i + 2}`);

export default function Price(props: ExhibitProps) {
  const [options, set] = useOptions(START, props);
  const sites = read(options.sites) ?? evenly(3);
  const turn = within(options.turn, 0, 0.5);
  const { runs } = options;
  const three = sites.length === 3;
  const turned = three ? within(options.turned, 0, 1) : 0;
  const [low, high] = shadow(sites, 2 * Math.PI * turn);
  const cost = price(sites);
  return (
    <>
      <Canvas
        view={{ sites: write(sites), turn, runs, turned }}
        label="People on a round floor, the shadows they throw, and a curtain that is higher where the shadow is longer. Drag a person to move them, drag elsewhere to go round. The names are buttons beside it, and arrow keys move them as well."
        enter={(host, view) => enter(host, view, set)}
      />
      <Panel
        claims={CLAIMS}
        lesson={
          <Lesson
            id="price"
            steps={lesson({ sites, turn, turned })}
            step={options.step}
            onStep={(step, next) => set({ ...next, step })}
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
        <div className={styles.people} role="group" aria-label="Move with the arrow keys">
          <span>Drag them, or choose one and use the arrow keys</span>
          {sites.map((p, i) => (
            <button
              key={i}
              aria-label={`${NAMES[i]}, at ${p.map((x) => x.toFixed(2)).join(', ')}`}
              onKeyDown={(e) => {
                const by = KEYS[e.key];
                if (!by) return;
                e.preventDefault();
                set({ sites: write(moved(sites, i, by)) });
              }}
            >
              {NAMES[i]}
            </button>
          ))}
        </div>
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
        {three && (turned > 0 || options.step === TURNING) && (
          <Slider
            label="Add the triangle turned half round"
            min={0}
            max={1}
            value={turned}
            onChange={(next) => set({ turned: next })}
          >
            <span>
              half the way round the sum <b>{(cost * (1 + turned)).toFixed(3)}</b>
            </span>
          </Slider>
        )}
      </Dial>
    </>
  );
}
