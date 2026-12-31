import { Canvas } from '../../shell/Canvas';
import { Dial, Panel, Slider } from '../../shell/controls';
import { useOptions } from '../../shell/options';
import type { ExhibitProps } from '..';
import { CLAIMS } from './claims';
import { FAR } from './look';
import { enter } from './scene';

const START = { sight: 6.5 };

export default function Curve(props: ExhibitProps) {
  const [options, set] = useOptions(START, props);
  const sight = Math.min(FAR, Math.max(0, options.sight));
  return (
    <>
      <Canvas
        enter={enter}
        view={{ sight }}
        label="The sky seen from inside the figure-eight knot. Arrow keys turn, W A S D move, Q and E roll."
      />
      <Panel claims={CLAIMS}>
        <p>
          You are inside the space round the figure-eight knot. Its floors are surfaces, one above
          the other. Gold: that way you come out above the one you set out from. Blue: below it.
        </p>
      </Panel>
      <Dial note="Drag to look, scroll to fly. Draw the dial out slowly and watch the border fold itself over the whole sky.">
        <Slider
          label="How far you look"
          min={0}
          max={FAR}
          value={sight}
          onChange={(next) => set({ sight: next })}
        >
          <span>
            <b>{sight.toFixed(1)}</b> radii of curvature
          </span>
        </Slider>
      </Dial>
    </>
  );
}
