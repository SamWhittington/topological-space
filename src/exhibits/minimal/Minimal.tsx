import { Canvas } from '../../shell/Canvas';
import { Check, Choice, Dial, Panel, Slider } from '../../shell/controls';
import { useOptions } from '../../shell/options';
import type { ExhibitProps } from '..';
import { CLAIMS } from './claims';
import type { FamilyId } from './model';
import { enter, NAMED } from './scene';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const START = { family: 'catenoid', turn: calm ? 0.9 : 0, runs: !calm, soap: true };

const CHOICES: readonly (readonly [FamilyId, string])[] = [
  ['catenoid', 'Catenoid and helicoid'],
  ['schwarz', 'Schwarz’s surfaces and the gyroid'],
  ['costa', 'Costa’s surface'],
];
/** Within this many radians of a surface with a name, the slider goes to it. */
const NEAR = 0.02;
const QUARTER = Math.PI / 2;

export default function Minimal(props: ExhibitProps) {
  const [options, set] = useOptions(START, props);
  const family = CHOICES.find(([id]) => id === options.family)?.[0] ?? 'catenoid';
  const turn = Math.min(QUARTER, Math.max(0, options.turn));
  const { runs, soap } = options;
  const near = (at: number) => NAMED[family].find(([named]) => Math.abs(named - at) < NEAR);
  return (
    <>
      <Canvas
        view={{ family, turn, runs, soap }}
        label="A minimal surface as a film of soap. Drag to go round it, scroll to go in."
        enter={(host, view) => enter(host, view, (now) => set({ turn: now }))}
      />
      <Panel claims={CLAIMS}>
        <Choice
          legend="Surface"
          options={CHOICES}
          value={family}
          onChange={(next) => set({ family: next, turn: 0 })}
        />
        <Check checked={soap} onChange={(next) => set({ soap: next })}>
          Of soap. Otherwise its two sides are gold and blue.
        </Check>
      </Panel>
      <Dial note="Bending keeps every length and every normal. Between the surfaces with names, loops come open or pieces pass through one another.">
        <Slider
          label="Bend"
          min={0}
          max={QUARTER}
          value={turn}
          onChange={(next) => set({ turn: near(next)?.[0] ?? next, runs: false })}
        >
          <span>
            <b>{near(turn)?.[1] ?? 'Between'}</b>
          </span>
          <span>{((turn * 180) / Math.PI).toFixed(1)}°</span>
        </Slider>
        <Check checked={runs} onChange={(next) => set({ runs: next })}>
          Let it bend
        </Check>
      </Dial>
    </>
  );
}
