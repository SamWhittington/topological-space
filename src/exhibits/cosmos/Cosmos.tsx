import { Canvas } from '../../shell/Canvas';
import { Check, Dial, Panel, Slider } from '../../shell/controls';
import { useOptions } from '../../shell/options';
import type { ExhibitProps } from '..';
import { CLAIMS } from './claims';
import styles from './cosmos.module.css';
import { pieces, SETS } from './model';
import { enter } from './scene';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const START = { cut: calm ? 0.8 : 0, facet: -1, runs: !calm };

const corner = (i: number) => {
  const angle = (Math.PI / 3) * (i - 1) - Math.PI / 2 - Math.PI / 6;
  return [Math.cos(angle), Math.sin(angle)] as const;
};
const path = (corners: number[]) => corners.map((i) => corner(i).join()).join(' ');
const SHAPES: Record<number, string> = { 3: 'triangle', 4: 'square', 5: 'pentagon' };

/** The hexagon of the particles, with the chords of a facet. */
function Hexagon({ facet }: { facet: number }) {
  const chords = SETS[facet] ?? [];
  const cuts = pieces(chords).map((sides) => SHAPES[sides]);
  return (
    <figure className={styles.figure}>
      <svg viewBox="-1.25 -1.25 2.5 2.5" aria-hidden>
        <polygon points={path([1, 2, 3, 4, 5, 6])} />
        {chords.map(([a, b]) => (
          <polyline key={`${a}${b}`} points={path([a, b])} />
        ))}
      </svg>
      <figcaption>
        {chords.length
          ? `This facet cuts the hexagon into ${cuts.slice(0, -1).join(', ')} and ${cuts.at(-1)}.`
          : 'Click a facet to see what it stands for.'}
      </figcaption>
    </figure>
  );
}

export default function Cosmos(props: ExhibitProps) {
  const [options, set] = useOptions(START, props);
  const cut = Math.min(1, Math.max(0, options.cut));
  const facet = SETS[options.facet] ? options.facet : -1;
  const { runs } = options;
  return (
    <>
      <Canvas
        view={{ cut, facet, runs }}
        label="A polytope as a cut stone. Click a facet, or drag to go round."
        enter={(host, view) => enter(host, view, set)}
      />
      <Panel claims={CLAIMS}>
        <Hexagon facet={facet} />
      </Panel>
      <Dial note="Clear facets are single chords, blue ones pairs, violet ones three at once: a whole way for the particles to meet.">
        <Slider
          label="Cut from the associahedron to the cosmohedron"
          min={0}
          max={1}
          value={cut}
          onChange={(next) => set({ cut: next, runs: false })}
        >
          <span>
            {cut ? 'The cosmohedron' : 'The associahedron'}: <b>{cut ? 44 : 9}</b> facets,{' '}
            <b>{cut ? 72 : 14}</b> corners
          </span>
        </Slider>
        <Check checked={runs} onChange={(next) => set({ runs: next })}>
          Let it be cut
        </Check>
      </Dial>
    </>
  );
}
