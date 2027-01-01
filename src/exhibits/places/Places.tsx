import { Canvas } from '../../shell/Canvas';
import { Check, Dial, Panel, Slider } from '../../shell/controls';
import controls from '../../shell/controls.module.css';
import { Lesson } from '../../shell/Lesson';
import { useOptions, within } from '../../shell/options';
import type { ExhibitProps } from '..';
import { CLAIMS } from './claims';
import { lesson } from './lesson';
import { balance, common, height, LARGEST, local, primes, read } from './model';
import styles from './places.module.css';
import { enter } from './scene';

const START = { step: 0, numbers: '720', lambda: 1, ceilings: false };
const short = (x: number) => (Math.abs(x) < 5e-4 ? '0' : x.toFixed(3));
const NAMES = ['First number', 'Second number', 'Third number'];

export default function Places(props: ExhibitProps) {
  const [options, set] = useOptions(START, props);
  const numbers = read(options.numbers) ?? [720];
  const lambda = within(options.lambda, 0.1, 3);
  const { ceilings } = options;
  const write = (next: number[]) => set({ numbers: next.join('.') });
  const up = local(numbers, Infinity, lambda) - common(numbers);
  const sum = balance(numbers, lambda);
  return (
    <>
      <Canvas
        view={{ numbers, lambda, ceilings }}
        label="A staircase: up by a golden step for the ordinary size, and down by a blue step for every prime. Drag to go round."
        enter={enter}
      />
      <Panel
        claims={CLAIMS}
        lesson={
          <Lesson
            id="places"
            steps={lesson({ numbers, lambda })}
            step={options.step}
            onStep={(step, next) => set({ ...next, step })}
          />
        }
      >
        <Slider
          label="How much sizes count, λ"
          min={0.1}
          max={3}
          step={0.1}
          value={lambda}
          onChange={(next) => set({ lambda: next })}
        >
          <span>
            <b>{lambda.toFixed(1)}</b>
          </span>
        </Slider>
        <Check checked={ceilings} onChange={(next) => set({ ceilings: next })}>
          Show the ceilings
        </Check>
      </Panel>
      <Dial note="Steps are counted from the common price, the logarithm of the rank. A prime that divides nothing makes no step.">
        <div className={styles.numbers}>
          {numbers.map((a, i) => (
            <label key={i}>
              {NAMES[i]}
              <input
                type="number"
                min={1}
                max={LARGEST}
                value={a}
                onChange={(e) => {
                  const next = Math.round(within(Number(e.target.value) || 1, 1, LARGEST));
                  write(numbers.map((b, k) => (k === i ? next : b)));
                }}
              />
            </label>
          ))}
          <button
            className={controls.button}
            disabled={numbers.length === 3}
            onClick={() => write([...numbers, 1])}
          >
            One more
          </button>
          <button
            className={controls.button}
            disabled={numbers.length === 1}
            onClick={() => write(numbers.slice(0, -1))}
          >
            One less
          </button>
        </div>
        <div className={controls.slider}>
          <output>
            <span>
              size <b>+{up.toFixed(3)}</b>
            </span>
            <span>
              primes {primes(numbers).join(', ') || 'none'} <b>{(sum - up).toFixed(3)}</b>
            </span>
            <span>
              left over <b>{short(sum)}</b>
            </span>
            {ceilings && (
              <span>
                lost <b>{short(lambda * height(numbers) - sum)}</b>, λ · height{' '}
                <b>{short(lambda * height(numbers))}</b>
              </span>
            )}
          </output>
        </div>
      </Dial>
    </>
  );
}
