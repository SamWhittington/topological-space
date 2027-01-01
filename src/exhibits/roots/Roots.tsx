import type { ReactNode } from 'react';
import { Canvas } from '../../shell/Canvas';
import { Check, Choice, Dial, Panel, Slider } from '../../shell/controls';
import { Lesson } from '../../shell/Lesson';
import { useOptions, within } from '../../shell/options';
import type { ExhibitProps } from '..';
import { CLAIMS } from './claims';
import { lesson } from './lesson';
import { degree, extra, type Kind, KINDS, largest, POWERS, sum as sumOf, wronskian } from './model';
import { COLOURS, enter } from './scene';

const START = { step: 0, kind: 'one', n: 3, rings: false };
export type Options = Omit<typeof START, 'step'>;

const t = <i>t</i>;
const tn = (n: number) => (
  <>
    {t}
    {n > 1 && <sup>{n}</sup>}
  </>
);
/** The three parts of a sum as they are written. */
const WRITTEN: Record<Kind, (n: number) => [ReactNode, ReactNode, ReactNode]> = {
  one: (n) => [tn(n), <>(1 − {tn(n)})</>, '1'],
  squares: (n) => [<>({tn(n)} − 1)²</>, <>4{tn(n)}</>, <>({tn(n)} + 1)²</>],
  two: (n) => [
    tn(n),
    <>
      ({t} − 1){n > 1 && <sup>{n}</sup>}
    </>,
    <i key="h">h</i>,
  ],
};

export default function Roots(props: ExhibitProps) {
  const [{ step, ...options }, set] = useOptions(START, props);
  const kind = KINDS.find((k) => k === options.kind) ?? 'one';
  const n = Math.round(within(options.n, ...POWERS));
  const { rings } = options;
  const sum = sumOf(kind, n);
  const [f, g, h] = WRITTEN[kind](n);
  const part = (text: ReactNode, of: number) => <b style={{ color: COLOURS[of] }}>{text}</b>;
  return (
    <>
      <Canvas
        view={{ kind, n, rings }}
        label="The plane of complex numbers as a floor, with a tower of beads at every root. Drag to go round."
        enter={enter}
      />
      <Panel
        claims={CLAIMS}
        lesson={
          <Lesson
            id="roots"
            steps={lesson({ kind, n, rings, sum })}
            step={step}
            onStep={(to, next) => set({ ...next, step: to })}
          />
        }
      >
        <Choice
          legend="Sum"
          row
          options={[
            ['one', 'With 1'],
            ['squares', 'Two squares'],
            ['two', 'Two powers'],
          ]}
          value={kind}
          onChange={(next) => set({ kind: next })}
        />
      </Panel>
      <Dial note="Colours show to which part a root belongs. The number 1 has no roots.">
        <div>
          {part(f, 0)} + {part(g, 1)} = {part(h, 2)}
        </div>
        <Slider
          label="Power n"
          min={POWERS[0]}
          max={POWERS[1]}
          step={1}
          value={n}
          onChange={(next) => set({ n: next })}
        >
          <span>
            largest degree <b>{largest(sum)}</b>, towers <b>{sum.roots.length}</b>
          </span>
          <span>
            extra beads <b>{extra(sum)}</b>, degree of W{' '}
            <b>{degree(wronskian(sum.parts[0], sum.parts[1]))}</b>
          </span>
        </Slider>
        <Check checked={rings} onChange={(next) => set({ rings: next })}>
          Show the roots of W
        </Check>
      </Dial>
    </>
  );
}
