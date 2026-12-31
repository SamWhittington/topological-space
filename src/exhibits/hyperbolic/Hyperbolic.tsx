import { Canvas } from '../../shell/Canvas';
import { Check, Choice, Dial, Panel } from '../../shell/controls';
import { useOptions } from '../../shell/options';
import type { ExhibitProps } from '..';
import { CLAIMS } from './claims';
import { device, type LatticeId, LATTICES } from './model';
import { enter } from './scene';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const START = { lattice: 'octagons', ring: false, at: 0, small: false, runs: !calm };

const CHOICES: readonly (readonly [LatticeId, string])[] = [
  ['octagons', 'Octagons, three at each corner'],
  ['dodecagons', 'Dodecagons, four at each corner'],
  ['kagome', 'Sites on the links of the octagons'],
];
const STRIKES = [
  ['site', 'One site'],
  ['ring', 'A ring, with signs that alternate'],
] as const;

export default function Hyperbolic(props: ExhibitProps) {
  const [options, set] = useOptions(START, props);
  const lattice = CHOICES.find(([id]) => id === options.lattice)?.[0] ?? 'octagons';
  const { ring, small, runs } = options;
  const whole = LATTICES[lattice];
  const { points, links } = small ? device(whole) : whole;
  const at = Math.max(0, Math.floor(options.at)) || 0;
  return (
    <>
      <Canvas
        view={{ lattice, ring, at, small, runs }}
        label="A lattice of the hyperbolic plane, drawn as a disc. Click a site to strike it, drag to go round."
        enter={(host, view) => enter(host, view, (next) => set({ at: next }))}
      />
      <Panel claims={CLAIMS}>
        <Choice
          legend="Lattice"
          options={CHOICES}
          value={lattice}
          onChange={(next) => set({ lattice: next, at: 0 })}
        />
        <Check checked={small} onChange={(next) => set({ small: next, at: 0 })}>
          Only the part that was built.
        </Check>
      </Panel>
      <Dial note="Click the lattice to put the photon there. The higher and brighter a site, the likelier it is found there. The colour is the phase of its wave.">
        <Choice
          legend="Strike"
          options={STRIKES}
          value={ring ? 'ring' : 'site'}
          onChange={(next) => set({ ring: next === 'ring', at: 0 })}
        />
        <output>
          <b>{points.length}</b> sites, <b>{links.length}</b> links
        </output>
        <Check checked={runs} onChange={(next) => set({ runs: next })}>
          Let time run
        </Check>
      </Dial>
    </>
  );
}
