import { studio } from '../../engines/studio';
import type { Scene } from '../../shell/Canvas';
import { look, RADIUS } from './look';
import { device, type Lattice, type LatticeId, LATTICES, Photon, ring, STEP } from './model';

export interface View {
  lattice: LatticeId;
  /** Whether a whole ring is struck, with signs that alternate, or one site. */
  ring: boolean;
  /** The number of the site, or of the ring. */
  at: number;
  /** Whether only the device is there. */
  small: boolean;
  runs: boolean;
}

/** Units of time in a second, and from one strike to the next. */
const PACE = 2.2;
const EVERY = 26;
/** The moment that is shown where nothing runs. */
const STILL = 4.2;

const devices = new Map<Lattice, Lattice>();
function latticeOf({ lattice, small }: View): Lattice {
  const whole = LATTICES[lattice];
  if (!small) return whole;
  const made = devices.get(whole) ?? device(whole);
  devices.set(whole, made);
  return made;
}

export async function enter(
  host: HTMLElement,
  view: View,
  struck: (at: number) => void,
): Promise<Scene<View>> {
  const { scene, build, show } = look();
  let lattice = latticeOf(view);
  let photon = new Photon(lattice, [[0, 1]]);
  let [left, one] = [0, 1];

  function strike() {
    lattice = latticeOf(view);
    build(lattice);
    const { faces, points } = lattice;
    photon = new Photon(
      lattice,
      view.ring ? ring(faces[view.at] ?? faces[0]) : [[view.at < points.length ? view.at : 0, 1]],
    );
    if (!view.runs) photon.run(STILL);
    one = 0;
    put();
  }
  /** The photon spreads over ever more sites, so the picture is as bright as the brightest of them allows. */
  function put() {
    let most = 0;
    for (let i = 0; i < photon.now.length; i += 2)
      most = Math.max(most, Math.hypot(photon.now[i], photon.now[i + 1]));
    one = one ? one + (most - one) * 0.06 : most;
    show(photon.now, one);
  }

  strike();
  const easel = await studio(host, {
    scene,
    from: [0.7, 2.2, 3.1],
    at: [-0.12, -0.2, 0],
    field: 40,
    reach: [0.6, 8],
    glow: 0.4,
    turns: true,
    advance(seconds) {
      if (view.runs) {
        for (left += PACE * seconds; left > STEP; left -= STEP) photon.step();
        if (photon.time > EVERY) strike();
        put();
      }
      return view.runs;
    },
    tap({ origin, direction }) {
      const far = -origin.y / direction.y;
      const [x, y] = [origin.x + far * direction.x, -origin.z - far * direction.z];
      const { points, faces } = lattice;
      // In the lengths of the hyperbolic plane, nearly.
      const away = points.map(
        (p) => Math.hypot(x / RADIUS - p[0] / (1 + p[2]), y / RADIUS - p[1] / (1 + p[2])) * p[2],
      );
      const list = view.ring ? faces.map((f) => Math.max(...f.map((i) => away[i]))) : away;
      struck(list.indexOf(Math.min(...list)));
    },
  });
  easel.wake();
  return {
    set(next) {
      view = next;
      strike();
      easel.wake();
    },
    dispose: () => easel.dispose(),
  };
}
