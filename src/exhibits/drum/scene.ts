import { studio } from '../../engines/studio';
import type { Scene } from '../../shell/Canvas';
import { look, RADIUS } from './look';
import { answers, play, sound, swing } from './strike';
import { mesh, octagon } from './surface';
import { tones } from './tones';

/** How far out the even corners of the octagon lie. The first makes all corners alike. */
export const SURFACES = { bolza: 0.8408964, long: 0.93, star: 0.978 };
export type SurfaceId = keyof typeof SURFACES;

export interface View {
  surface: SurfaceId;
  /** One tone alone, or 0 for all that a blow wakes. */
  tone: number;
  /** The point that is struck. */
  at: number;
  runs: boolean;
}

export const COUNT = 36;
/** Units of time in a second, from blow to blow, and the moment that is shown where nothing runs. */
const PACE = 0.9;
const EVERY = 13;
const STILL = 1.35;

const made = new Map<SurfaceId, ReturnType<typeof make>>();
function make(id: SurfaceId) {
  const skin = mesh(octagon(SURFACES[id]), 4);
  return { skin, tones: tones(skin, COUNT) };
}
/** The surface and its tones, worked out once. */
export function drumOf(id: SurfaceId) {
  const drum = made.get(id) ?? make(id);
  made.set(id, drum);
  return drum;
}

export function ring(id: SurfaceId, tone: number, at: number): void {
  const { tones: all } = drumOf(id);
  const by = answers(all, at, tone);
  // One tone is heard at its loudest.
  const ear = tone
    ? all.shapes[tone].reduce((best, x, i, list) => (x > list[best] ? i : best), 0)
    : at;
  play((rate) => sound(all, by, ear, rate));
}

export async function enter(
  host: HTMLElement,
  view: View,
  struck: (at: number) => void,
): Promise<Scene<View>> {
  const { scene, build, show } = look();
  let drum = drumOf(view.surface);
  let by: number[] = [];
  let heights = new Float64Array(0);
  let time = 0;

  const put = () => {
    swing(drum.tones, by, time, view.tone, heights);
    if (!view.tone) {
      // The blow spreads out thin: what is left is shown at the size it has at its best.
      const most = Math.sqrt(heights.reduce((sum, x) => sum + x * x, 0) / heights.length);
      const scale = 0.62 / Math.max(most, 0.5);
      for (let i = 0; i < heights.length; i++) heights[i] *= scale;
    }
    show(heights);
  };
  function strike() {
    by = answers(drum.tones, Math.min(view.at, drum.skin.size - 1), view.tone);
    time = view.runs ? 0 : view.tone ? 0 : STILL;
    put();
  }
  function begin() {
    drum = drumOf(view.surface);
    heights = new Float64Array(drum.skin.size);
    build(SURFACES[view.surface], drum.skin);
    strike();
  }
  begin();
  const easel = await studio(host, {
    scene,
    from: [0.6, 2.5, 2.8],
    at: [-0.12, -0.2, 0],
    field: 40,
    reach: [0.6, 8],
    glow: 0.25,
    turns: true,
    advance(seconds) {
      if (view.runs) {
        time += PACE * seconds;
        if (!view.tone && time > EVERY) time = 0;
        put();
      }
      return view.runs;
    },
    tap({ origin, direction }) {
      const far = -origin.y / direction.y;
      const [x, y] = [origin.x + far * direction.x, -origin.z - far * direction.z].map(
        (c) => c / RADIUS,
      );
      const away = drum.skin.points.map(([a, b]) => Math.hypot(a - x, b - y) / (1 - a * a - b * b));
      struck(drum.skin.own[away.indexOf(Math.min(...away))]);
    },
  });
  easel.wake();
  return {
    set(next) {
      const other = next.surface !== view.surface;
      const again = next.at !== view.at || next.tone !== view.tone || next.runs !== view.runs;
      view = next;
      if (other) begin();
      else if (again) strike();
      easel.wake();
    },
    dispose: () => easel.dispose(),
  };
}
