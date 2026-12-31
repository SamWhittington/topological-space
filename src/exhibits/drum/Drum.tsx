import { Canvas } from '../../shell/Canvas';
import { Check, Choice, Dial, Panel, Slider } from '../../shell/controls';
import controls from '../../shell/controls.module.css';
import { useOptions } from '../../shell/options';
import type { ExhibitProps } from '..';
import { CLAIMS } from './claims';
import { COUNT, drumOf, enter, ring, type SurfaceId } from './scene';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const START = { surface: 'bolza', tone: 0, at: 0, runs: !calm, sound: true };

const CHOICES: readonly (readonly [SurfaceId, string])[] = [
  ['bolza', 'Bolza’s surface'],
  ['long', 'Drawn out'],
  ['star', 'Drawn out farther'],
];

export default function Drum(props: ExhibitProps) {
  const [options, set] = useOptions(START, props);
  const surface = CHOICES.find(([id]) => id === options.surface)?.[0] ?? 'bolza';
  const tone = Math.min(COUNT - 1, Math.max(0, Math.round(options.tone)));
  const at = Math.max(0, Math.floor(options.at)) || 0;
  const { runs, sound } = options;
  const { values } = drumOf(surface).tones;
  /** Changes something, and lets it be heard. */
  const strike = (next: Partial<typeof START>) => {
    set(next);
    const all = { ...options, ...next };
    if (sound) ring(all.surface as SurfaceId, all.tone, all.at);
  };
  return (
    <>
      <Canvas
        view={{ surface, tone, at, runs }}
        label="A closed surface as a drum, with its copies in the hyperbolic plane. Click to strike it, drag to go round."
        enter={(host, view) =>
          enter(host, view, (next) => {
            set({ at: next, tone: 0 });
            if (new URLSearchParams(location.hash.split('?')[1]).get('sound') !== 'off')
              ring(surface, 0, next);
          })
        }
      />
      <Panel claims={CLAIMS}>
        <Choice
          legend="Surface"
          options={CHOICES}
          value={surface}
          onChange={(next) => strike({ surface: next, tone: 0, at: 0 })}
        />
        <Check checked={sound} onChange={(next) => set({ sound: next })}>
          Sound
        </Check>
      </Panel>
      <Dial note="Click the surface to strike it there. Gold is up and blue is down; sand gathers where nothing moves.">
        <Slider
          label="One tone alone"
          min={0}
          max={COUNT - 1}
          step={1}
          value={tone}
          onChange={(next) => strike({ tone: next })}
        >
          <span>
            <b>{tone ? `Tone ${tone}` : 'Struck: all tones at once'}</b>
          </span>
          <span>
            {tone ? 'eigenvalue' : 'the lowest'} {values[tone || 1].toPrecision(2)}
          </span>
        </Slider>
        <button className={controls.button} onClick={() => strike({ tone })}>
          {tone ? 'Sound it' : 'Strike again'}
        </button>
        <Check checked={runs} onChange={(next) => set({ runs: next })}>
          Let it swing
        </Check>
      </Dial>
    </>
  );
}
