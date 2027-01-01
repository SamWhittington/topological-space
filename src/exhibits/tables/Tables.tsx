import { Canvas } from '../../shell/Canvas';
import { Choice, Dial, Panel, Slider } from '../../shell/controls';
import { Lesson } from '../../shell/Lesson';
import { useOptions, within } from '../../shell/options';
import type { ExhibitProps } from '..';
import { Chart } from './Chart';
import { CLAIMS } from './claims';
import { lesson } from './lesson';
import { agree, MOST, mostOfPairs, pairs, priceOfAgree, rank } from './model';
import { enter, PEOPLE } from './scene';

const START = { step: 0, d: 8, open: 0, who: 0 };

export default function Tables(props: ExhibitProps) {
  const [options, set] = useOptions(START, props);
  const view = {
    d: Math.round(within(options.d, 2, MOST)),
    open: within(options.open, 0, 1),
    who: Math.round(within(options.who, 0, 2)),
  };
  const { d, open, who } = view;
  const ranks = [agree(d), pairs(d).map(({ cell }) => cell)].map((cells) => rank(cells, who, d));
  return (
    <>
      <Canvas
        view={view}
        label="Two tables of beads in glass cubes, which unfold into matrices. Drag to go round."
        enter={enter}
      />
      <Panel
        claims={CLAIMS}
        lesson={
          <Lesson
            chapter={3}
            steps={lesson(view)}
            step={options.step}
            onStep={(step, next) => set({ ...next, step })}
            next={{ id: 'small', title: 'Small in two ways' }}
          />
        }
      >
        <Choice
          legend="Set against the other two"
          row
          options={PEOPLE.map((name, i) => [`${i}`, name] as const)}
          value={`${who}`}
          onChange={(next) => set({ who: Number(next) })}
        />
        <Slider
          label="Unfold"
          min={0}
          max={1}
          value={open}
          onChange={(next) => set({ open: next })}
        >
          <span>
            ranks <b>{ranks[0]}</b> and <b>{ranks[1]}</b>
          </span>
        </Slider>
      </Panel>
      <Dial note="White is the price of the left table. Red is the most that the right one can cost. The curves run on to 4096 values.">
        <Chart d={d} />
        <Slider
          label="Number of values"
          min={2}
          max={MOST}
          step={1}
          value={d}
          onChange={(next) => set({ d: next })}
        >
          <span>
            <b>{d}</b> values
          </span>
          <span>
            left costs <b>{priceOfAgree(d).toFixed(2)}</b>, right at most{' '}
            <b>{mostOfPairs(d).toFixed(2)}</b>
          </span>
        </Slider>
      </Dial>
    </>
  );
}
