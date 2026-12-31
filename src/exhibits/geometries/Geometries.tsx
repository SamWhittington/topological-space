import { Canvas } from '../../shell/Canvas';
import { Dial, Pad, Panel } from '../../shell/controls';
import { useOptions } from '../../shell/options';
import type { ExhibitProps } from '..';
import { CLAIMS } from './claims';
import styles from './geometries.module.css';
import { name } from './model';
import { enter } from './scene';

const START = { k: 0, t: 0.45 };
const [WIDE, HIGH] = [1.15, 0.95];
const BOX = [-WIDE - 0.05, -0.12, WIDE + 0.05, HIGH + 0.05] as const;

const NAMES: [k: number, t: number, text: string][] = [
  [-0.75, 0, 'H² × R'],
  [0, 0, 'E³'],
  [0.75, 0, 'S² × R'],
  [-0.75, 0.55, 'SL₂'],
  [0, 0.7, 'Nil'],
  [0.75, 0.75, 'S³'],
];
const within = (x: number, low: number, high: number) => Math.min(high, Math.max(low, x));
/** To the lines on the map, if it is near one. */
function snapped(k: number, t: number) {
  const [x, y] = [Math.abs(k) < 0.05 ? 0 : k, t < 0.04 ? 0 : t];
  const round = Math.sqrt(Math.max(0, x)) / 2;
  return { k: +x.toFixed(2), t: x > 0 && y && Math.abs(y - round) < 0.03 ? round : +y.toFixed(2) };
}

export default function Geometries(props: ExhibitProps) {
  const [options, set] = useOptions(START, props);
  const space = { k: within(options.k, -WIDE, WIDE), t: within(options.t, 0, HIGH) };
  const curve = Array.from({ length: 41 }, (_, i) => {
    const k = (WIDE * i) / 40;
    return `${k.toFixed(3)},${(Math.sqrt(k) / 2).toFixed(4)}`;
  });
  return (
    <>
      <Canvas
        view={space}
        label="A hall of pillars in a curved space. Arrow keys turn, W A S D move, Q and E roll."
        enter={enter}
      />
      <Panel claims={CLAIMS}>
        <p>
          Each pillar stands over one point of a surface. The map chooses how the surface is curved,
          and how the pillars wind about one another.
        </p>
      </Panel>
      <Dial note="To the right the surface is a sphere, to the left it is hyperbolic. Upwards the twist grows. On the dotted line the 3-sphere is perfectly round.">
        <Pad
          label="Map of geometries"
          text={name(space)}
          box={BOX}
          value={{ x: space.k, y: space.t }}
          step={0.05}
          onChange={(k, t) => set(snapped(within(k, -WIDE, WIDE), within(t, 0, HIGH)))}
        >
          <rect className={styles.left} x={-WIDE} y={0} width={WIDE} height={HIGH} />
          <rect className={styles.right} x={0} y={0} width={WIDE} height={HIGH} />
          <path className={styles.line} d={`M${-WIDE} 0H${WIDE}M0 0V${HIGH}`} />
          <polyline className={styles.round} points={curve.join(' ')} />
          {NAMES.map(([k, t, text]) => (
            <text key={text} x={k} y={-t} dy={t ? 0 : 0.1} transform="scale(1 -1)">
              {text}
            </text>
          ))}
        </Pad>
        <output>
          <b>{name(space)}</b> · curvature {space.k.toFixed(2)}, twist {space.t.toFixed(2)}
        </output>
      </Dial>
    </>
  );
}
