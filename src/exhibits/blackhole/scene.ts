import { toMatrix } from '../../engines/nodes';
import { stage } from '../../engines/stage';
import { type Mat, multiply, rotation, translation } from '../../maths/geometry';
import { beamAt, clear, wrap } from '../../maths/pose';
import type { Scene } from '../../shell/Canvas';
import { Flight } from '../../shell/flight';
import { look } from './look';
import { HALL, height } from './model';

export interface View {
  /** Your height over the edge of space; the horizon is infinitely high. */
  height: number;
}
export const [LOWEST, HIGHEST] = [0.3, 2.6];
const REPORT = 0.1;

/**
 * Hovering at a height near the middle of the hall. The horizon fills the sky, and the higher you are, the more
 * of it: so you look level at first and down from higher up.
 */
const hovering = (h: number): Mat =>
  multiply(
    multiply(translation(-1, [0.8, 0.6, 0, 0], 0.35), translation(-1, [0, 0, 1, 0], h)),
    multiply(
      rotation([0, 0, 1, 0], 0.5),
      rotation([1, 0, 0, 0], 0.1 + 1.25 * Math.max(0, 1 - (h - 0.3) / 1.6) ** 1.3),
    ),
  );

const PILLARS = HALL.edges.map(({ faces: [i, j], product }) =>
  beamAt(-1, HALL.faces[i].plane, HALL.faces[j].plane, product, 0.12),
);

export async function enter(
  host: HTMLElement,
  view: View,
  moved: (height: number) => void,
): Promise<Scene<View>> {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const { colour, uniforms, here } = look();
  let last = hovering(view.height);
  const settle = (pose: Mat): Mat => {
    const next = clear(-1, wrap(HALL, pose), PILLARS);
    const h = height(next);
    // Turning is free, but nobody hovers at the horizon or at the edge.
    if (h < LOWEST || h > HIGHEST) return last;
    return (last = next);
  };
  const flight = new Flight(-1, 0.4, last, settle, !calm, () => easel.wake());
  let told = 0;
  const show = () => {
    uniforms.eye.value.copy(toMatrix(flight.pose));
    here.value = flight.pose[2][3];
  };
  show();
  const easel = await stage(host, {
    colour,
    uniforms,
    advance(seconds) {
      const flying = flight.advance(seconds);
      show();
      if ((told += seconds) > REPORT && flying) {
        told = 0;
        moved(height(flight.pose));
      }
      return flying;
    },
  });
  const deaf = flight.listen(host);
  easel.wake();
  return {
    set(next) {
      // What the flight itself has told the page comes back here, and changes nothing.
      if (Math.abs(next.height - height(flight.pose)) < 0.02) return;
      flight.pose = last = hovering(next.height);
      flight.drifts = false;
      show();
      easel.wake();
    },
    dispose() {
      deaf();
      easel.dispose();
    },
  };
}
