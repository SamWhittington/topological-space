import { studio } from '../../engines/studio';
import type { Scene } from '../../shell/Canvas';
import { look } from './look';
import { type Crystal, STEP, Tapped, TAPS_AT } from './model';

export interface View {
  m: number;
  runs: boolean;
  notch: boolean;
}

const [WIDE, DEEP] = [42, 26];
const TAP: [number, number] = [17, 0];
const whole = () => true;
const notched = (x: number, y: number) => !(x >= 28 && x < 34 && y < 7);

/** Units of time in a second, and from tap to tap. */
const PACE = 7;
const EVERY = 95;
/** The moment that is shown where nothing runs. */
const STILL = 44;
/** The largest size of a wave after a tap that finds an edge to run along. */
const ONE = 0.024;

export async function enter(host: HTMLElement, view: View): Promise<Scene<View>> {
  const crystal: Crystal = { wide: WIDE, deep: DEEP, there: whole };
  const { scene, tune, show } = look(crystal);
  let [tapped, left] = [new Tapped(crystal, view.m, TAP), 0];

  const begin = () => {
    tune(view.m);
    tapped = new Tapped({ ...crystal, there: view.notch ? notched : whole }, view.m, TAP);
    tapped.run(view.runs ? TAPS_AT / 2 : STILL);
  };
  const put = () => show(tapped.now, ONE, tapped.crystal.there);
  begin();
  put();
  const easel = await studio(host, {
    scene,
    from: [1.1, 1.5, 4.3],
    at: [0, -0.05, 0],
    field: 36,
    reach: [0.8, 9],
    glow: 0.35,
    turns: true,
    advance(seconds) {
      if (view.runs) {
        for (left += PACE * seconds; left > STEP; left -= STEP) tapped.step();
        if (tapped.time > EVERY) begin();
        put();
      }
      return view.runs;
    },
  });
  easel.wake();
  return {
    set(next) {
      view = next;
      begin();
      put();
      easel.wake();
    },
    dispose: () => easel.dispose(),
  };
}
