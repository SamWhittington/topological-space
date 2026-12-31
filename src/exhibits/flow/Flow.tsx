import { useState } from 'react';
import { Canvas } from '../../shell/Canvas';
import { Check, Choice, Dial, Panel, Slider } from '../../shell/controls';
import { useOptions } from '../../shell/options';
import type { ExhibitProps } from '..';
import { CLAIMS } from './claims';
import type { Law } from './model';
import { enter, type News } from './scene';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const START = { law: 'mean', balls: 2, neck: 0.2, time: calm ? 0.45 : 0, runs: !calm };

const LAWS = [
  ['mean', 'Mean curvature: a surface'],
  ['ricci', 'Ricci: a 3-sphere, one dimension left out'],
] as const;

const within = (x: number, low: number, high: number) => Math.min(high, Math.max(low, x));
const cutsIn = (n: number) => (n === 0 ? 'no cut yet' : n === 1 ? 'one cut' : `${n} cuts`);

export default function Flow(props: ExhibitProps) {
  const [options, set] = useOptions(START, props);
  const [news, setNews] = useState<News>();
  const law: Law = options.law === 'ricci' ? 'ricci' : 'mean';
  const balls = Math.round(within(options.balls, 2, 4));
  const neck = +within(options.neck, 0.1, 0.5).toFixed(2);
  const time = within(options.time, 0, 1);
  const { runs } = options;
  return (
    <>
      <Canvas
        view={{ law, balls, neck, time, runs }}
        label="Molten metal that flows by its curvature. Drag to go round it."
        enter={(host, view) =>
          enter(host, view, (next) => {
            setNews(next);
            set({ time: next.time });
          })
        }
      />
      <Panel claims={CLAIMS}>
        <Choice
          legend="What flows, and how"
          options={LAWS}
          value={law}
          onChange={(next) => set({ law: next, time: 0 })}
        />
        <Slider
          label="Balls in a row"
          min={2}
          max={4}
          step={1}
          value={balls}
          onChange={(next) => set({ balls: next, time: 0 })}
        >
          <span>
            <b>{balls}</b>
          </span>
        </Slider>
        <Slider
          label="Width of the necks"
          min={0.1}
          max={0.5}
          step={0.02}
          value={neck}
          onChange={(next) => set({ neck: next, time: 0 })}
        >
          <span>
            <b>{Math.round((neck / 0.62) * 100)}%</b> of that of the balls
          </span>
        </Slider>
      </Panel>
      <Dial note="It glows where it curves most. Where a neck gets too thin it is cut and capped, and each piece goes on alone.">
        <Slider
          label="Time"
          min={0}
          max={1}
          value={time}
          onChange={(next) => set({ time: next, runs: false })}
        >
          <span>
            {news?.pieces === 0
              ? 'All gone'
              : news?.pieces === 1
                ? 'In one piece'
                : `In ${news?.pieces ?? 1} pieces`}
          </span>
          <span>{cutsIn(news?.cuts ?? 0)}</span>
        </Slider>
        <Check checked={runs} onChange={(next) => set({ runs: next })}>
          Let time run
        </Check>
      </Dial>
    </>
  );
}
