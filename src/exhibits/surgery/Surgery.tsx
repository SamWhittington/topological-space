import { useState } from 'react';
import { Canvas } from '../../shell/Canvas';
import { Dial, Pad, Panel } from '../../shell/controls';
import controls from '../../shell/controls.module.css';
import { useOptions } from '../../shell/options';
import type { ExhibitProps } from '..';
import { CLAIMS } from './claims';
import { fill, isWhole, rim, type Slope, UNFILLED, WHOLE } from './model';
import { enter } from './scene';
import styles from './surgery.module.css';

const BOX = [-9.5, 0, 9.5, 4.6] as const;
/** Where the point stands in the plane for the knot without a filling: at the edge, on its way out. */
const OUT = { x: 9.5, y: 4.6 };
/** Within this distance of a whole slope, the point goes to it. */
const NEAR = 0.16;

const RIM = rim(121);
const name = ({ p, q }: Slope) => (q === 0 ? '∞' : q === 1 ? `${p}` : `${p}/${q}`);

export default function Surgery(props: ExhibitProps) {
  const [{ p, q }, set] = useOptions({ ...UNFILLED }, props);
  const slope = fill({ p, q }) ? { p, q } : UNFILLED;
  const [volume, setVolume] = useState<number>();
  const unfilled = slope.p === UNFILLED.p;

  const choose = (x: number, y: number) => {
    const whole = WHOLE.find((s) => Math.hypot(s.p - x, s.q - y) < NEAR);
    const next = whole ?? { p: +x.toFixed(2), q: +y.toFixed(2) };
    if (fill(next)) set({ p: next.p, q: next.q });
  };
  const text = unfilled
    ? 'The knot, not filled'
    : isWhole(slope)
      ? `Slope ${name(slope)}: a closed space`
      : `Between slopes: ${slope.p}, ${slope.q}`;

  return (
    <>
      <Canvas
        view={slope}
        label="Inside the figure-eight knot. Arrow keys turn, W A S D move, Q and E roll."
        enter={(host, start) => enter(host, start, (filled) => setVolume(filled.volume))}
      />
      <Panel claims={CLAIMS}>
        <p className={styles.text}>
          The glowing tubes are all one: a neighbourhood of the core of the surgery. Without a
          filling it is the knot itself, infinitely far away.
        </p>
      </Panel>
      <Dial note="Drag the point to choose how the knot is filled. Dots are closed spaces; in the dark middle there is no hyperbolic one.">
        <Pad
          label="Slope of the surgery"
          text={text}
          box={BOX}
          value={unfilled ? OUT : { x: slope.p, y: slope.q }}
          step={0.25}
          onChange={choose}
        >
          <rect className={styles.plane} x={-9.5} y={0} width={19} height={4.6} />
          <path
            className={styles.broken}
            d={`M${RIM[0].p} 0 ${RIM.map((s) => `L${s.p.toFixed(3)} ${s.q.toFixed(3)}`).join('')} Z`}
          />
          {WHOLE.filter((s) => s.q).map((s) => (
            <circle
              key={name(s)}
              cx={s.p}
              cy={s.q}
              r={s.exceptional ? 0.07 : 0.11}
              className={s.exceptional ? styles.exception : styles.whole}
            />
          ))}
        </Pad>
        <div className={styles.line}>
          <output>
            <b>{text}</b>
            {volume !== undefined && <span> · volume {volume.toFixed(4)}</span>}
          </output>
          <button
            className={controls.button}
            disabled={unfilled}
            onClick={() => set({ ...UNFILLED })}
          >
            Take the filling out
          </button>
        </div>
      </Dial>
    </>
  );
}
