import { Canvas } from '../../shell/Canvas';
import { Dial, Panel, Slider } from '../../shell/controls';
import { Lesson } from '../../shell/Lesson';
import { useOptions, within } from '../../shell/options';
import type { ExhibitProps } from '..';
import { CLAIMS } from './claims';
import { lesson } from './lesson';
import { divisor, factored, type Hit, hits, LARGEST, quality, radicals } from './model';
import { enter } from './scene';

const START = { step: 0, extra: 0, a: 1, c: 81 };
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
  return (
    <>
      <Canvas
        view={{ extra, a, c }}
        label="A cloud of points, one for each sum, and a pane of glass that can be tilted. Click a point to see its sum, drag to go round."
        enter={(host, view) => enter(host, view, (hit) => set({ a: hit.a, c: hit.c }))}
      />
      <Panel
        claims={CLAIMS}
        lesson={
          <Lesson
            chapter={6}
            steps={lesson({ extra, a, c, above, chosen })}
            step={options.step}
            onStep={(step, next) => set({ ...next, step })}
            next={{ id: 'stencils', title: 'Back to chapter 1' }}
          />
        }
      />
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
    </>
  );
}
