import { Canvas } from '../../shell/Canvas';
import { Check, Dial, Panel, Slider } from '../../shell/controls';
import { useOptions } from '../../shell/options';
import type { ExhibitProps } from '..';
import { CLAIMS } from './claims';
import { shapeAt } from './model';
import { enter } from './scene';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const START = { dial: -0.8, runs: !calm };

export default function Conifold(props: ExhibitProps) {
  const [options, set] = useOptions(START, props);
  const dial = Math.min(1, Math.max(-1, options.dial));
  const { runs } = options;
  const { three, two } = shapeAt(Math.abs(dial) < 0.01 ? 0 : dial);
  return (
    <>
      <Canvas
        view={{ dial, runs }}
        label="Two pairs of horns of glass, gold and blue, that meet in the middle. Drag to go round."
        enter={(host, view) => enter(host, view, (now) => set({ dial: now }))}
      />
      <Panel claims={CLAIMS}>
        <p>
          The space has six dimensions. Every gold circle stands for a 3-sphere, every blue one for
          an ordinary sphere.
        </p>
      </Panel>
      <Dial note="In the middle one of the spheres shrinks to nothing and the other begins to open.">
        <Slider
          label="Pinch, and open the other way"
          min={-1}
          max={1}
          value={dial}
          onChange={(next) => set({ dial: next, runs: false })}
        >
          <span>
            <b>
              {three
                ? 'A 3-sphere in the middle'
                : two
                  ? 'A 2-sphere in the middle'
                  : 'The conifold: a sharp point'}
            </b>
          </span>
          <span>{three || two ? `radius ${(three || two).toFixed(2)}` : ''}</span>
        </Slider>
        <Check checked={runs} onChange={(next) => set({ runs: next })}>
          Let it run
        </Check>
      </Dial>
    </>
  );
}
