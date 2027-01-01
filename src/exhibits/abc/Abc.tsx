import { Canvas } from '../../shell/Canvas';
import { Choice, Dial, Panel, Slider } from '../../shell/controls';
import { Lesson } from '../../shell/Lesson';
import { useOptions, within } from '../../shell/options';
import type { ExhibitProps } from '..';
import { CLAIMS } from './claims';
import { lesson } from './lesson';
import { enter as enterMark } from './mark';
import {
  divisor,
  factored,
  FIXED,
  gain,
  type Hit,
  hits,
  LARGEST,
  MOST_BITS,
  quality,
  radicals,
} from './model';
import { enter } from './scene';

const START = { step: 0, show: 'sums', extra: 0, a: 1, c: 81, away: 0.6, bits: 1 };
export type Options = Omit<typeof START, 'step'>;
const rad = radicals(LARGEST);
const HITS = hits(LARGEST, rad);

const Primes = ({ n }: { n: number }) =>
  n === 1
    ? '1'
    : factored(n).map(([p, e], i) => (
        <span key={p}>
          {i ? ' · ' : ''}
          {p}
          {e > 1 && <sup>{e}</sup>}
        </span>
      ));

export default function Abc(props: ExhibitProps) {
  const [options, set] = useOptions(START, props);
  const extra = within(options.extra, 0, 0.6);
  const c = Math.round(within(options.c, 2, LARGEST));
  const one = Math.round(within(options.a, 1, c - 1));
  // The smaller part; and 1 if an address asks for a sum with a common divisor.
  const a = divisor(one, c) === 1 ? Math.min(one, c - one) : 1;
  const chosen: Hit = { a, c, radical: rad[a] * rad[c - a] * rad[c] };
  const above = HITS.filter((t) => quality(t) > 1 + extra).length;
  const same = HITS.findIndex((t) => t.a === a && t.c === c);
  const next = HITS.findIndex((t) => t.c >= c);
  const place = same >= 0 ? same : next >= 0 ? next : HITS.length - 1;
  const mark = options.show === 'mark';
  const away = within(options.away, 0, 1);
  const bits = Math.round(within(options.bits, 1, MOST_BITS));
  const worth = gain(away) * bits;
  const settings = { show: options.show, extra, a, c, away, bits };
  return (
    <>
      {mark ? (
        <Canvas
          key="mark"
          view={{ away, bits }}
          label="Three people on a floor, a long row of boxes of which one is marked, and two columns. Drag to go round."
          enter={enterMark}
        />
      ) : (
        <Canvas
          key="sums"
          view={{ extra, a, c }}
          label="A cloud of points, one for each sum, and a pane of glass that can be tilted. Click a point to see its sum, drag to go round."
          enter={(host, view) => enter(host, view, (hit) => set({ a: hit.a, c: hit.c }))}
        />
      )}
      <Panel
        claims={CLAIMS}
        lesson={
          <Lesson
            id="abc"
            steps={lesson({ ...settings, above, chosen })}
            step={options.step}
            onStep={(step, next) => set({ ...next, step })}
          />
        }
      >
        <Choice
          legend="Show"
          row
          options={[
            ['sums', 'The sums'],
            ['mark', 'The proof'],
          ]}
          value={options.show}
          onChange={(show) => set({ show })}
        />
      </Panel>
      {mark ? (
        <Dial note="Alice and Bob stand 2 apart. The fixed amount is not known here; we take 3.">
          <Slider
            label="Carol’s distance from the line"
            min={0}
            max={1}
            value={away}
            onChange={(next) => set({ away: next })}
          >
            <span>
              the guess costs <b>2</b> for each bit, the place is worth{' '}
              <b>{(2 + gain(away)).toFixed(3)}</b>
            </span>
          </Slider>
          <Slider
            label="Length of the row"
            min={1}
            max={MOST_BITS}
            step={1}
            value={bits}
            onChange={(next) => set({ bits: next })}
          >
            <span>
              2<sup>{bits}</sup> tables, so the place has <b>{bits}</b>{' '}
              {bits === 1 ? 'bit' : 'bits'}
            </span>
            <span>
              the mark adds at most <b>{FIXED}</b>, at least <b>{worth.toFixed(2)}</b>
            </span>
          </Slider>
        </Dial>
      ) : (
        <Dial note="All sums with c up to 130 are drawn, and below 100,000 those with c above the product of the primes.">
          <Slider
            label="Tilt the glass"
            min={0}
            max={0.6}
            step={0.01}
            value={extra}
            onChange={(next) => set({ extra: next })}
          >
            <span>
              c = product to the power <b>{(1 + extra).toFixed(2)}</b>
            </span>
            <span>
              <b>{above}</b> points above it
            </span>
          </Slider>
          <Slider
            label="Go through the points above the first glass"
            min={0}
            max={HITS.length - 1}
            step={1}
            value={place}
            onChange={(to) => set({ a: HITS[to].a, c: HITS[to].c })}
          />
          <div>
            <Primes n={a} /> + <Primes n={c - a} /> = <Primes n={c} />. Each prime once:{' '}
            <b>{chosen.radical}</b>, and c is <b>{c}</b>.
          </div>
        </Dial>
      )}
    </>
  );
}
