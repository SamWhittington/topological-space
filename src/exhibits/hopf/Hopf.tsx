import { Canvas } from '../../shell/Canvas';
import { Check, Choice, Dial, Panel, Slider } from '../../shell/controls';
import { useOptions } from '../../shell/options';
import type { ExhibitProps } from '..';
import { BaseSphere } from './BaseSphere';
import { CLAIMS } from './claims';
import { FAMILIES, family } from './model';
import { COUNT, enter, FAMILY_IDS } from './scene';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const START = { family: 'rings', knot: '1-1', turn: 0, runs: !calm, magnet: false };

const KNOTS = [
  ['1-1', 'Circles: Hopf’s own'],
  ['1-2', 'Once and twice'],
  ['2-3', 'Trefoils'],
  ['2-5', 'Five-pointed knots'],
  ['3-4', 'Three and four'],
] as const;

export default function Hopf(props: ExhibitProps) {
  const [options, set] = useOptions(START, props);
  const kind = FAMILY_IDS.find((f) => f === options.family) ?? 'rings';
  const knot = KNOTS.find(([id]) => id === options.knot)?.[0] ?? '1-1';
  const [p, q] = options.magnet ? [1, 1] : knot.split('-').map(Number);
  const { runs, magnet } = options;
  const turn = Math.min(2 * Math.PI, Math.max(0, options.turn));
  return (
    <>
      <Canvas
        view={{ family: kind, p, q, turn, runs, magnet }}
        label="Fibres of the 3-sphere. Drag to go round them, scroll to come nearer."
        enter={(host, view) => enter(host, view, (now) => set({ turn: now }))}
      />
      <Panel claims={CLAIMS}>
        <BaseSphere fibres={family(kind, COUNT)} />
        <Choice
          legend="Points on the sphere, a fibre for each"
          options={FAMILY_IDS.map((id) => [id, FAMILIES[id]])}
          value={kind}
          onChange={(next) => set({ family: next })}
        />
        {!magnet && (
          <Choice
            legend="How the fibres wind"
            options={KNOTS}
            value={knot}
            onChange={(next) => set({ knot: next })}
          />
        )}
        <Check checked={magnet} onChange={(next) => set({ magnet: next })}>
          Show the magnet: a hopfion.
        </Check>
      </Panel>
      <Dial note="Every tube is a closed curve, and every two are linked. The colour of a tube is the colour of its point on the small sphere.">
        <Slider
          label="Turn the 3-sphere"
          min={0}
          max={2 * Math.PI}
          value={turn}
          onChange={(next) => set({ turn: next, runs: false })}
        >
          <span>
            <b>{Math.round((turn * 180) / Math.PI)}°</b> in the fourth dimension
          </span>
        </Slider>
        <Check checked={runs} onChange={(next) => set({ runs: next })}>
          Let it turn
        </Check>
      </Dial>
    </>
  );
}
