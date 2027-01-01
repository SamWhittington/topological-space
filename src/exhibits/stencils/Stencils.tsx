import { Canvas } from '../../shell/Canvas';
import { Choice, Dial, Panel } from '../../shell/controls';
import controls from '../../shell/controls.module.css';
import { Lesson } from '../../shell/Lesson';
import { useOptions } from '../../shell/options';
import type { ExhibitProps } from '..';
import { CLAIMS } from './claims';
import { lesson } from './lesson';
import { best, bill, doubts, filled, passed, read, SEES, SIZES, write } from './model';
import { COLOURS, enter, PEOPLE } from './scene';
import styles from './stencils.module.css';

const START = { step: 0, n: 2, stencils: '' };
const NAMES = ['i', 'j', 'k'];
export default function Stencils(props: ExhibitProps) {
  const [options, set] = useOptions(START, props);
  const n = SIZES.includes(options.n) ? options.n : START.n;
  const stencils = read(n, options.stencils) ?? filled(n, true);
  const words = passed(n, stencils);
  const red = doubts(n, words).length;
  const { cost, shared } = bill(words);
  const clean = !red && words.length > 1;
  const flip = (who: number, at: number) =>
    set({
      stencils: write(
        stencils.map((one, w) => one.map((open, x) => (w === who && x === at ? !open : open))),
      ),
    });

  const steps = lesson({ n, words: words.length, clean, shut: stencils.flat().includes(false) });

  return (
    <>
      <Canvas
        view={{ n, stencils: options.stencils }}
        label="A cube of lamps between three stencils. Click a tile to open or shut it, drag to go round. The same tiles are buttons below."
        enter={(host, view) =>
          enter(host, view, (who, at) => {
            document.getElementById(`tile-${who}-${at}`)?.click();
          })
        }
      />
      <Panel
        claims={CLAIMS}
        lesson={
          <Lesson
            chapter={1}
            steps={steps}
            step={options.step}
            onStep={(step, next) => set({ ...next, step })}
            next={{ id: 'price', title: 'The price of a shared bit' }}
          />
        }
      >
        <Choice
          legend="Values on each wire"
          row
          options={SIZES.map((x) => [`${x}`, `${x}`] as const)}
          value={`${n}`}
          onChange={(next) => set({ n: Number(next), stencils: '' })}
        />
      </Panel>
      <Dial note="A word is shared if nobody is in doubt. Bits of wire are counted by the values in use.">
        <div className={styles.people}>
          {SEES.map(([p, q], who) => (
            <div key={who} style={{ color: COLOURS[who] }}>
              <h2>
                {PEOPLE[who]} sees {NAMES[p]}, {NAMES[q]}
              </h2>
              <div className={styles.grid} style={{ gridTemplateColumns: `repeat(${n}, 1fr)` }}>
                {stencils[who].map((open, at) => (
                  <button
                    key={at}
                    id={`tile-${who}-${at}`}
                    aria-pressed={open}
                    aria-label={`${PEOPLE[who]}, ${NAMES[p]} ${Math.floor(at / n)}, ${NAMES[q]} ${at % n}`}
                    onClick={() => flip(who, at)}
                  />
                ))}
              </div>
            </div>
          ))}
          <output className={styles.bill}>
            <span>{red ? 'someone is in doubt' : 'for each shared bit'}</span>
            <b>{clean ? (cost / shared).toFixed(2) : '–'}</b>
            <span>
              {words.length} {words.length === 1 ? 'lamp' : 'lamps'}, {shared.toFixed(2)} bits
            </span>
            <span>wires: {cost.toFixed(2)} bits</span>
          </output>
        </div>
        <div className={styles.ways}>
          <button className={controls.button} onClick={() => set({ stencils: '' })}>
            Open all
          </button>{' '}
          <button className={controls.button} onClick={() => set({ stencils: write(best(n)) })}>
            Most words we know
          </button>
        </div>
      </Dial>
    </>
  );
}
