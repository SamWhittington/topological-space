import {
  BoxGeometry,
  CylinderGeometry,
  Mesh,
  MeshBasicNodeMaterial,
  MeshPhysicalMaterial,
  type Ray,
  Scene as Space,
  SphereGeometry,
  TorusGeometry,
} from 'three/webgpu';
import { vec3 } from 'three/tsl';
import { type Label, Labels } from '../../engines/labels';
import { studio } from '../../engines/studio';
import { swarm, type Triple } from '../../engines/swarm';
import type { Scene } from '../../shell/Canvas';
import { seldom } from '../../shell/motion';
import { curtain } from './curtain';
import {
  distance,
  MOST,
  outline,
  type Point,
  price,
  REACH,
  read,
  shadow,
  wires,
  write,
} from './model';

export interface View {
  sites: string;
  /** The direction of the line on which the shadow falls, in turns from 0 to a half. */
  turn: number;
  runs: boolean;
}

export const NAMES = ['Alice', 'Bob', 'Carol', 'Dora', 'Emil', 'Fay'];
/** Of the plane in the picture, and the radius of the wall. */
const SCALE = 1.45;
const WALL = 2.35;
/** Of the curtain's height to the shadow's length. */
const TALL = 0.62;
/** How far from the middle the shadow is caught. */
const SCREEN = 1.22;
const PACE = 0.035;
const GOLD: Triple = [1, 0.5, 0.1];
const WHITE: Triple = [1, 0.95, 0.85];
const BLUE: Triple = [0.35, 0.65, 1];

export async function enter(
  host: HTMLElement,
  view: View,
  tell: (news: { turn?: number; sites?: string }) => void,
): Promise<Scene<View>> {
  const scene = new Space();
  const floor = new Mesh(
    new CylinderGeometry(WALL + 0.06, WALL + 0.06, 0.05, 160),
    new MeshPhysicalMaterial({ color: 0x0a0f1c, roughness: 0.28, metalness: 0.3, clearcoat: 1 }),
  );
  floor.position.y = -0.03;
  const { mesh: cloth, hang } = curtain(WALL);
  const gilt = new MeshBasicNodeMaterial();
  gilt.colorNode = vec3(1.9, 1, 0.3);
  const level = new Mesh(
    new TorusGeometry(WALL, 0.011, 8, 160, Math.PI).rotateX(-Math.PI / 2),
    gilt,
  );
  // What the pointer drags follows at once.
  const people = swarm(new SphereGeometry(1, 32, 20), MOST, true);
  const rods = swarm(new BoxGeometry(1, 1, 1), 40, true);
  scene.add(floor, cloth, level, people.mesh, rods.mesh);
  const labels = new Labels(host);

  let sites = read(view.sites)!;
  let { turn } = view;
  let held = -1;
  const report = seldom((now: number) => tell({ turn: now }));
  const put = ([x, y]: Point, height = 0): Triple => [SCALE * x, height, -SCALE * y];

  function show() {
    const angle = 2 * Math.PI * turn;
    const size = (a: number) => {
      const [low, high] = shadow(sites, a);
      return high - low;
    };
    hang((a) => TALL * SCALE * size(a), angle);
    const cost = price(sites);
    level.position.y = (TALL * SCALE * cost * 2) / Math.PI;
    sites.forEach((p, i) => people.put(i, put(p, 0.075), [0.075, 0.075, 0.075], WHITE, 0.9));
    people.keep(sites.length);

    let n = 0;
    const rod = (
      a: Point,
      b: Point,
      height: number,
      thick: number,
      colour: Triple,
      glow: number,
    ) => {
      const middle: Point = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      const way = Math.atan2(b[1] - a[1], b[0] - a[0]);
      rods.put(n++, put(middle, height), [SCALE * distance(a, b), thick, thick], colour, glow, way);
    };
    const corners = outline(sites);
    corners.forEach((p, i) => rod(p, corners[(i + 1) % corners.length], 0.075, 0.028, WHITE, 1));
    for (const [a, b] of wires(sites)) rod(sites[a], sites[b], 0.012, 0.014, GOLD, 0.7);

    // Parallel light comes over the floor, and the shadow falls on a line across it.
    const [u, across]: Point[] = [
      [Math.cos(angle), Math.sin(angle)],
      [Math.sin(angle), -Math.cos(angle)],
    ];
    const [low, high] = shadow(sites, angle);
    const on = (x: number): Point => [x * u[0] + SCREEN * across[0], x * u[1] + SCREEN * across[1]];
    rod(on(-1.05), on(1.05), 0.006, 0.01, BLUE, 0.25);
    rod(on(low), on(high), 0.02, 0.05, BLUE, 2.2);
    for (const end of [low, high]) {
      const site = sites.find((p) => Math.abs(p[0] * u[0] + p[1] * u[1] - end) < 1e-9)!;
      rod(site, on(end), 0.008, 0.007, BLUE, 0.8);
    }
    const long = TALL * SCALE * (high - low);
    const foot: Triple = [WALL * u[0], long / 2, -WALL * u[1]];
    rods.put(n++, foot, [0.05, long, 0.05], BLUE, 2.2);
    rods.keep(n);

    const words: Label[] = sites.map((p, i) => ({ text: NAMES[i], at: put(p, 0.27) }));
    words.push(
      { text: 'this shadow', at: [foot[0], long + 0.16, foot[2]], colour: '#9cc8ff' },
      // At the end of the curtain that is further from this shadow.
      {
        text: 'average',
        at: [(turn < 0.25 ? -1 : 1) * (WALL - 0.1), level.position.y + 0.15, -0.5],
        colour: '#ffb050',
      },
    );
    labels.set(words);
  }
  show();

  /** Where a ray meets the floor. */
  const under = ({ origin, direction }: Ray): Point => {
    const t = -origin.y / direction.y;
    return [(origin.x + t * direction.x) / SCALE, -(origin.z + t * direction.z) / SCALE];
  };
  const easel = await studio(host, {
    scene,
    from: [-0.8, 4.3, 6.9],
    at: [0.75, 0.1, 0.35],
    field: 36,
    reach: [2.5, 14],
    glow: 0.3,
    labels,
    advance(seconds) {
      if (view.runs && held < 0) {
        turn = (turn + PACE * seconds) % 0.5;
        report(turn);
        show();
      }
      const moves = [people, rods].map((s) => s.advance(seconds)).some(Boolean);
      return view.runs || moves;
    },
    grab(ray) {
      const at = under(ray);
      const far = sites.map((p) => distance(p, at));
      held = far.indexOf(Math.min(...far));
      if (far[held] > 0.16) held = -1;
      return held >= 0;
    },
    drag(ray) {
      const [x, y] = under(ray);
      const out = Math.max(1, Math.hypot(x, y) / REACH);
      sites = sites.map((p, i) => (i === held ? [x / out, y / out] : p));
      show();
      tell({ sites: write(sites) });
    },
  });
  for (const type of ['pointerup', 'pointercancel']) host.addEventListener(type, () => (held = -1));
  easel.wake();
  return {
    set(next) {
      if (!next.runs || !view.runs) ({ turn } = next);
      view = next;
      if (held < 0) sites = read(next.sites)!;
      show();
      easel.wake();
    },
    dispose: () => easel.dispose(),
  };
}
