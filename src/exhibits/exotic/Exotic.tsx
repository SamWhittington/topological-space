import { Canvas } from '../../shell/Canvas';
import { Check, Choice, Dial, Panel, Slider } from '../../shell/controls';
import { useOptions } from '../../shell/options';
import type { ExhibitProps } from '..';
import { CLAIMS } from './claims';
import { type Door, PAIRS, ROUNDS, STOPS } from './model';
import { enter, type Part } from './scene';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const START = { part: 'doors', turn: 0.6, stop: 0, share: calm ? 1 : 0, runs: !calm };

const PARTS: readonly (readonly [Part, string])[] = [
  ['piece', '1. Take four curves out'],
  ['doors', '2. Glue two copies'],
  ['torus', '3. Put a torus back differently'],
];
const NOTES: Record<Part, string> = {
  piece:
    'The plane of two complex numbers has four dimensions, and three are seen. Of it, the four sheets of glass are taken away.',
  doors:
    'A plan, not a likeness: each copy is a tetrahedron, one inside the other, with four points and four edges as doors. Thin wires join doors that also meet. At last every point is made one with its twin in the other copy.',
  torus:
    'The points that are their own twins form a torus. You see a thick ring; times one more circle, it is that torus with all that is near it. It is taken out and put back differently: the threads show where its old circles go. Only at the ends of the dial do they close.',
};

const within = (x: number, low: number, high: number) => Math.min(high, Math.max(low, x));
const named = (door: Door) =>
  `${door[0] === 'V' ? 'point' : 'edge'} ${Number(door[1]) + 1} of the ${door[2] === '+' ? 'outer' : 'inner'} copy`;

function told(stop: number): string {
  if (stop < PAIRS.length) {
    const [a, b] = PAIRS[stop].map(named);
    return `Doors: ${a}, and ${b}.`;
  }
  const steps = ROUNDS[stop - PAIRS.length].length;
  return steps === 3
    ? 'A round of three steps. The gap in its middle is filled.'
    : 'A round of four steps. It closes by itself.';
}

export default function Exotic(props: ExhibitProps) {
  const [options, set] = useOptions(START, props);
  const part = PARTS.find(([id]) => id === options.part)?.[0] ?? 'doors';
  const turn = within(options.turn, 0, 2 * Math.PI);
  const stop = Math.round(within(options.stop, 0, STOPS - 1));
  const share = within(options.share, 0, 1);
  const { runs } = options;
  return (
    <>
      <Canvas
        view={{ part, turn, stop, share, runs }}
        label="How an exotic 4-sphere is built, in three steps. Drag to go round."
        enter={(host, view) => enter(host, view, set)}
      />
      <Panel claims={CLAIMS}>
        <Choice
          legend="Step"
          options={PARTS}
          value={part}
          onChange={(next) => set({ part: next })}
        />
      </Panel>
      <Dial note={NOTES[part]}>
        {part === 'piece' && (
          <Slider
            label="Turn the fourth dimension into view"
            min={0}
            max={2 * Math.PI}
            value={turn}
            onChange={(next) => set({ turn: next, runs: false })}
          >
            <span>
              <b>{Math.round((turn * 180) / Math.PI)}°</b>
            </span>
          </Slider>
        )}
        {part === 'doors' && (
          <Slider
            label="Go through the doors"
            min={0}
            max={STOPS - 1}
            step={1}
            value={stop}
            onChange={(next) => set({ stop: next, runs: false })}
          >
            <span>{told(stop)}</span>
          </Slider>
        )}
        {part === 'torus' && (
          <Slider
            label="Put the torus back differently"
            min={0}
            max={1}
            value={share}
            onChange={(next) => set({ share: next, runs: false })}
          >
            <span>
              {share === 0
                ? 'As it was: gold goes along the torus, blue round it.'
                : share === 1
                  ? 'Gold goes along it three times and once round. Blue goes along it once.'
                  : 'On the way: no thread closes.'}
            </span>
          </Slider>
        )}
        <Check checked={runs} onChange={(next) => set({ runs: next })}>
          Let it run
        </Check>
      </Dial>
    </>
  );
}
