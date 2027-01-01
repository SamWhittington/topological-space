import { useState } from 'react';
import { Canvas } from '../../shell/Canvas';
import { Check, Dial, Panel, Slider } from '../../shell/controls';
import { useOptions } from '../../shell/options';
import type { ExhibitProps } from '..';
import { CLAIMS } from './claims';
import { enter, type News } from './scene';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const START = { part: 0.9, time: 0.3, runs: !calm };
const MOST = 1.6;

export default function Twins(props: ExhibitProps) {
  const [options, set] = useOptions(START, props);
  const [news, setNews] = useState<News>();
  const part = Math.min(MOST, Math.max(0, options.part));
  const time = Math.min(4, Math.max(0, options.time));
  const { runs } = options;
  return (
    <>
      <Canvas
        view={{ part, time, runs }}
        label="Two tori side by side, coloured by how much they bend, with two lights on each. Drag to go round."
        enter={(host, view) =>
          enter(host, view, (next) => {
            setNews(next);
            set({ time: next.time });
          })
        }
      />
      <Panel claims={CLAIMS}>
        <p>
          Every line on the left torus has a partner on the right one, just as long. The colours put
          the points in order of bend, from most one way, blue, to most the other, red.
        </p>
        <Check checked={runs} onChange={(next) => set({ runs: next })}>
          Let the lights move.
        </Check>
      </Panel>
      <Dial note="At the left end of the dial they are one torus. Then they part, but lengths and bends stay alike from point to point.">
        <Slider
          label="Part the twins"
          min={0}
          max={MOST}
          value={part}
          onChange={(next) => set({ part: next })}
        >
          <span>straight from light to light:</span>
          {news && (
            <span>
              <b>{news.apart[0].toFixed(2)}</b> and <b>{news.apart[1].toFixed(2)}</b>
            </span>
          )}
        </Slider>
      </Dial>
    </>
  );
}
