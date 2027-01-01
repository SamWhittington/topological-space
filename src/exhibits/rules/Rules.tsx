import { Canvas } from '../../shell/Canvas';
import { Choice, Dial, Panel, Slider } from '../../shell/controls';
import { Lesson } from '../../shell/Lesson';
import { useOptions, within } from '../../shell/options';
import type { ExhibitProps } from '..';
import { enter as enterArch } from './arch';
import { enter as enterBlocks } from './blocks';
import { CLAIMS } from './claims';
import { lesson } from './lesson';
import { arch, either, LENGTHS, price, SIZES, what, where } from './model';

const START = { step: 0, show: 'blocks', how: 'both', a: 2, b: 3, share: 0.8, letters: 24 };
export type Options = Omit<typeof START, 'step'>;
const whole = (x: number, [low, high]: readonly [number, number]) =>
  Math.round(within(x, low, high));

export default function Rules(props: ExhibitProps) {
  const [{ step, ...options }, set] = useOptions(START, props);
  const view = {
    ...options,
    a: whole(options.a, SIZES),
    b: whole(options.b, SIZES),
    share: within(options.share, 0, 1),
    letters: whole(options.letters, LENGTHS),
  };
  const { show, how, a, b, share, letters } = view;
  const blocks = show === 'blocks';
  const both = how === 'both';
  const size = (label: string, value: number, key: 'a' | 'b') => (
    <Slider
      label={label}
      min={SIZES[0]}
      max={SIZES[1]}
      step={1}
      value={value}
      onChange={(next) => set({ [key]: next })}
    >
      <span>
        <b>{value}</b> {value === 1 ? 'value' : 'values'}
      </span>
      <span>
        alone it costs <b>{price(value).toFixed(2)}</b>
      </span>
    </Slider>
  );
  return (
    <>
      {blocks ? (
        <Canvas
          key="blocks"
          view={{ a, b, both }}
          label="Two shared words as beads in small cubes, and both put together in a large one. Drag to go round."
          enter={enterBlocks}
        />
      ) : (
        <Canvas
          key="arch"
          view={{ a, b, share, letters }}
          label="Bars for long words, by the share of letters from the gold set, under an arch. Drag to go round."
          enter={enterArch}
        />
      )}
      <Panel
        claims={CLAIMS}
        lesson={
          <Lesson
            id="rules"
            steps={lesson(view)}
            step={step}
            onStep={(to, next) => set({ ...next, step: to })}
          />
        }
      >
        <Choice
          legend="Show"
          row
          options={[
            ['blocks', 'Two words'],
            ['arch', 'Long words'],
          ]}
          value={show}
          onChange={(next) => set({ show: next })}
        />
        {blocks && (
          <Choice
            legend="Put together"
            row
            options={[
              ['both', 'Both at once'],
              ['either', 'One or the other'],
            ]}
            value={how}
            onChange={(next) => set({ how: next })}
          />
        )}
      </Panel>
      {blocks ? (
        <Dial note="Prices on the triangle with sides 1: 3/2 times the logarithm of the number of values.">
          {size('Gold set', a, 'a')}
          {size('Blue set', b, 'b')}
          <div>
            {both ? 'Both at once' : 'One or the other'}: <b>{both ? a * b : a + b}</b> values,
            which cost <b>{(both ? price(a) + price(b) : either(price(a), price(b))).toFixed(2)}</b>
          </div>
        </Dial>
      ) : (
        <Dial note="Heights are bits for one letter. The green line is the logarithm of all letters, gold and blue.">
          <Slider
            label="Share of gold letters"
            min={0}
            max={1}
            value={share}
            onChange={(next) => set({ share: next })}
          >
            <span>
              <b>{(100 * share).toFixed(0)}%</b>: where <b>{where(share).toFixed(3)}</b> + which{' '}
              <b>{what(share, a, b).toFixed(3)}</b> = <b>{arch(share, a, b).toFixed(3)}</b>
            </span>
            <span>
              log₂ {a + b} = <b>{Math.log2(a + b).toFixed(3)}</b>
            </span>
          </Slider>
          <Slider
            label="Letters in a word"
            min={LENGTHS[0]}
            max={LENGTHS[1]}
            step={1}
            value={letters}
            onChange={(next) => set({ letters: next })}
          >
            <span>
              <b>{letters}</b>
            </span>
          </Slider>
        </Dial>
      )}
    </>
  );
}
