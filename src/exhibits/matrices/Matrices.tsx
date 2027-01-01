import { Canvas } from '../../shell/Canvas';
import { Check, Choice, Dial, Panel, Slider } from '../../shell/controls';
import { Lesson } from '../../shell/Lesson';
import { useOptions, within } from '../../shell/options';
import type { ExhibitProps } from '..';
import { CLAIMS } from './claims';
import { enter as enterCube } from './cube';
import { lesson } from './lesson';
import styles from './matrices.module.css';
import { arms, least, round, sent, SEVEN, written } from './model';
import { enter as enterPeople } from './people';

const START = { step: 0, show: 'cube', on: '0000000', x: 0.5, y: 0.9 };
export type Options = Omit<typeof START, 'step'>;
/** How far Carol may go. */
const [ACROSS, UP] = [1.5, [0.05, 2]] as const;

export default function Matrices(props: ExhibitProps) {
  const [{ step, ...options }, set] = useOptions(START, props);
  const on = /^[01]{7}$/.test(options.on) ? options.on : START.on;
  const x = within(options.x, -ACROSS, ACROSS);
  const y = within(options.y, UP[0], UP[1]);
  const cube = options.show === 'cube';
  const [way, three] = [round(x, y), arms(x, y)];
  const ratio = way / least(three);
  const moved = Math.hypot(x - START.x, y - START.y) > 0.2;
  const count = [...on].filter((c) => c === '1').length;
  return (
    <>
      {cube ? (
        <Canvas
          key="cube"
          view={{ on }}
          label="A cube of 4 times 4 times 4 places. Frames mark the products that are wanted, beads what the chosen multiplications give. Drag to go round."
          enter={enterCube}
        />
      ) : (
        <Canvas
          key="people"
          view={{ x, y }}
          label="Three people at the corners of a triangle, and the same three distances on a tripod. Drag to go round."
          enter={enterPeople}
        />
      )}
      <Panel
        claims={CLAIMS}
        lesson={
          <Lesson
            id="matrices"
            steps={lesson({ ...options, on, x, y, ratio, moved })}
            step={step}
            onStep={(to, next) => set({ ...next, step: to })}
          />
        }
      >
        <Choice
          legend="Show"
          row
          options={[
            ['cube', 'The products'],
            ['people', 'The people'],
          ]}
          value={options.show}
          onChange={(show) => set({ show })}
        />
      </Panel>
      {cube ? (
        <Dial note="Gold counts +1, blue −1. White is a wanted product that counts once, in its green frame.">
          <div className={styles.seven}>
            {SEVEN.map((product, i) => (
              <Check
                key={i}
                checked={on[i] === '1'}
                onChange={(next) =>
                  set({ on: on.slice(0, i) + (next ? '1' : '0') + on.slice(i + 1) })
                }
              >
                <span>
                  {written('a', product.a)} · {written('b', product.b)} → {sent(product)}
                </span>
              </Check>
            ))}
          </div>
          <div>
            <b>{count}</b> of 7 multiplications
          </div>
        </Dial>
      ) : (
        <Dial note="Lengths as in the picture: Alice and Bob stand 2 apart.">
          <Slider
            label="Carol to the left or right"
            min={-ACROSS}
            max={ACROSS}
            step={0.01}
            value={x}
            onChange={(next) => set({ x: next })}
          />
          <Slider
            label="Carol nearer or further"
            min={UP[0]}
            max={UP[1]}
            step={0.01}
            value={y}
            onChange={(next) => set({ y: next })}
          >
            <span>
              all the way round <b>{way.toFixed(3)}</b>
            </span>
            <span>
              plane: shared bit <b>{(way / 2).toFixed(3)}</b>, power <b>2</b>
            </span>
            <span>
              tripod: at least <b>{least(three).toFixed(3)}</b>, power at most{' '}
              <b>{ratio.toFixed(3)}</b>
            </span>
          </Slider>
        </Dial>
      )}
    </>
  );
}
