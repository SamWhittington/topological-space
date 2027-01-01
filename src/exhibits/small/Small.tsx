import { Canvas } from '../../shell/Canvas';
import { Check, Choice, Dial, Panel, Slider } from '../../shell/controls';
import { Lesson } from '../../shell/Lesson';
import { useOptions, within } from '../../shell/options';
import type { ExhibitProps } from '..';
import { CLAIMS } from './claims';
import { lesson } from './lesson';
import { DIGITS, impostor, leastShare, rank, readAs, roundingError, ROWS } from './model';
import { enter, LAPS } from './scene';

const START = {
  step: 0,
  what: 'number',
  q: 6,
  turns: 0,
  off: 0,
  r: 4,
  rounds: false,
  wraps: false,
};
/** Less than a half, or the nearest whole number would be another one. */
const PUSH = 0.49;
const whole = (x: number, [low, high]: readonly [number, number]) =>
  Math.round(within(x, low, high));

export default function Small(props: ExhibitProps) {
  const [{ step, ...options }, set] = useOptions(START, props);
  const view = {
    ...options,
    q: whole(options.q, DIGITS),
    turns: whole(options.turns, [0, LAPS - 1]),
    off: within(options.off, -PUSH, PUSH),
    r: whole(options.r, ROWS),
  };
  const { q, r, turns, off, rounds, wraps } = view;
  const number = view.what === 'number';
  const table = impostor(r, q);
  const seen = rank(readAs(table, q, rounds, wraps));
  const least = leastShare(q, table.places, roundingError(r, q));
  return (
    <>
      <Canvas
        view={view}
        label="A line of numbers wound round like a screw, or a table of bars. Drag to go round."
        enter={enter}
      />
      <Panel
        claims={CLAIMS}
        lesson={
          <Lesson
            chapter={4}
            steps={lesson(view)}
            step={step}
            onStep={(to, next) => set({ ...next, step: to })}
            next={{ id: 'places', title: 'Every prime at once' }}
          />
        }
      >
        <Choice
          legend="Show"
          row
          options={[
            ['number', 'One number'],
            ['table', 'A table'],
          ]}
          value={view.what}
          onChange={(what) => set({ what })}
        />
        <Slider
          label="Binary digits kept"
          min={DIGITS[0]}
          max={DIGITS[1]}
          step={1}
          value={q}
          onChange={(next) => set({ q: next })}
        >
          <span>
            <b>{q}</b>: {2 ** q} counts as nothing
          </span>
        </Slider>
      </Panel>
      {number ? (
        <Dial note="The reader sees the direction, and the nearest whole number.">
          <Slider
            label="Whole turns"
            min={0}
            max={LAPS - 1}
            step={1}
            value={turns}
            onChange={(next) => set({ turns: next })}
          />
          <Slider
            label="A little push"
            min={-PUSH}
            max={PUSH}
            value={off}
            onChange={(next) => set({ off: next })}
          >
            <span>
              the number is <b>{+(1 + turns * 2 ** q + off).toFixed(3)}</b>
            </span>
            <span>
              the reader sees <b>1</b>
            </span>
          </Slider>
        </Dial>
      ) : (
        <Dial note="The rank is computed exactly, from what the reader sees.">
          <Slider
            label="Rows"
            min={ROWS[0]}
            max={ROWS[1]}
            step={1}
            value={r}
            onChange={(next) => set({ r: next })}
          >
            <span>
              true rank <b>1</b> of {r}, the reader sees <b>{seen}</b>
            </span>
            <span>
              <b>{table.places}</b> binary places; with these the rank is at least{' '}
              <b>{(least * r).toFixed(2)}</b>
            </span>
          </Slider>
          <Check checked={wraps} onChange={(next) => set({ wraps: next })}>
            Lose whole turns of {2 ** q}
          </Check>
          <Check checked={rounds} onChange={(next) => set({ rounds: next })}>
            Round to whole numbers
          </Check>
        </Dial>
      )}
    </>
  );
}
