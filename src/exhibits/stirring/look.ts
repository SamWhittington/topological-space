/**
 * Lacquer in a bowl, seen by asking of every point where it was at first. Its colours are waves over the first
 * place, so that what is finer than a pixel can be taken away exactly: a wave fades as it is squeezed. The rods
 * go on upwards as what they were: height is time gone by, and so they are a braid.
 */
import {
  clamp,
  cos,
  cross,
  dFdx,
  dFdy,
  dot,
  exp,
  float,
  Fn,
  If,
  instanceIndex,
  int,
  length,
  Loop,
  mat3,
  normalize,
  positionGeometry,
  positionView,
  pow,
  reflector,
  sin,
  sqrt,
  transformNormalToView,
  uniform,
  varying,
  vec2,
  vec3,
} from 'three/tsl';
import {
  CircleGeometry,
  InstancedMesh,
  Mesh,
  MeshPhysicalNodeMaterial,
  type Node,
  Scene,
  TorusGeometry,
  Vector4,
} from 'three/webgpu';
import { grid } from '../../engines/arcs';
import { type Float, type Int, type Vec3, vectors } from '../../engines/nodes';
import { APART, INNER, OUTER, ROD, rods, type Way } from './model';

type Vec2 = Node<'vec2'>;
/** How long it can be stirred, in halves of a period. */
export const MOST = 16;
/** Of the bowl in the picture, and in the braid the height of half a period. */
const RADIUS = 1.35;
const CLIMB = 0.27;
const SHOWN = 3.2;
const STEPS = 160;

/** Waves over the first place: how they lie there, their phase, and their share of red, green and blue. */
const WAVES: [number, number, number, [number, number, number]][] = [
  [5.2, 1.4, 0.4, [0.2, 0.05, -0.1]],
  [-2.1, 6.3, 1.9, [0.12, 0.09, 0.03]],
  [11, -7, 0.2, [-0.05, 0.035, 0.1]],
  [23, 9, 2.4, [0.06, 0.05, 0.02]],
  [-14, 31, 1.1, [0.04, 0.03, 0.02]],
];
const MEAN = [0.42, 0.24, 0.2] as const;

export function look() {
  const scene = new Scene();
  const halves = uniform(0);
  const braid = uniform(1);

  /** In columns: the first place of a point, and how it changes with either coordinate of the point. */
  const source = Fn(([p]: [Vec2]) => {
    const at = p.toVar();
    const [a, b] = [vec2(1, 0).toVar(), vec2(0, 1).toVar()];
    Loop({ start: int(0), end: int(MOST), type: 'int' }, ({ i }) => {
      // The last half first.
      const k = int(MOST - 1).sub(i as unknown as Int);
      const done = clamp(halves.sub(float(k)), 0, 1).toVar();
      If(done.greaterThan(0), () => {
        const ease = (x: Float) =>
          x
            .mul(x)
            .mul(x)
            .mul(x.mul(x.mul(6).sub(15)).add(10));
        const side = float(k.mod(int(2)))
          .mul(braid)
          .mul(2)
          .sub(1)
          .toVar();
        const centre = vec2(side.mul(APART / 2), 0).toVar();
        const from = at.sub(centre).toVar();
        const r = length(from).max(1e-5).toVar();
        const x = clamp(r.sub(INNER).div(OUTER - INNER), 0, 1).toVar();
        const whole = ease(done).mul(Math.PI).mul(side).toVar();
        const angle = whole.mul(ease(x).oneMinus()).toVar();
        const still = x.oneMinus();
        const slope = whole.mul(x.mul(x).mul(still).mul(still)).mul(-30 / (OUTER - INNER));
        const [c, s] = [cos(angle).toVar(), sin(angle).toVar()];
        const turn = (v: Vec2) => vec2(c.mul(v.x).sub(s.mul(v.y)), s.mul(v.x).add(c.mul(v.y)));
        const to = turn(from).toVar();
        const pull = vec2(to.y.negate(), to.x).mul(slope).div(r).toVar();
        for (const v of [a, b]) v.assign(turn(v).add(pull.mul(dot(from, v))));
        at.assign(to.add(centre));
      });
    });
    return mat3(vec3(at, 0), vec3(a, 0), vec3(b, 0));
  }).setLayout({ name: 'source', type: 'mat3', inputs: [{ name: 'p', type: 'vec2' }] });

  const lacquer = new MeshPhysicalNodeMaterial({ roughness: 0.28, metalness: 0.35, clearcoat: 1 });
  {
    const p = positionGeometry.xy as unknown as Vec2;
    const [across, down] = [dFdx(p), dFdy(p)];
    const found = source(p).toVar();
    const column = (i: number) => (found as unknown as { element(i: number): Vec3 }).element(i).xy;
    const start = column(0);
    // The inks were poured in bends.
    const bend = (v: Vec2) =>
      v.add(vec2(cos(start.y.mul(5).add(1)).mul(v.y), cos(start.x.mul(4)).mul(v.x)).mul(0.65));
    const first = start.add(
      vec2(sin(start.y.mul(5).add(1)).div(5), sin(start.x.mul(4)).div(4)).mul(0.65),
    );
    const [a, b] = [bend(column(1)), bend(column(2))];
    let colour: Vec3 = vec3(...MEAN);
    let tilt: Vec2 = vec2(0, 0);
    for (const [kx, ky, phase, share] of WAVES) {
      const k = vec2(kx, ky);
      const slope = vec2(dot(k, a), dot(k, b)).toVar();
      const [u, v] = [dot(slope, across), dot(slope, down)];
      const left = exp(u.mul(u).add(v.mul(v)).mul(-0.32)).toVar();
      const t = dot(k, first).add(phase).toVar();
      colour = colour.add(
        vec3(...share)
          .mul(cos(t))
          .mul(left),
      );
      tilt = tilt.add(slope.div(length(slope).add(14)).mul(sin(t)).mul(left).mul(0.16));
    }
    lacquer.colorNode = pow(colour.max(0.004), vec3(1.7));
    lacquer.normalNode = transformNormalToView(normalize(vec3(tilt, 1)));
    const mirror = reflector({ resolutionScale: 0.5 });
    mirror.target.rotateX(-Math.PI / 2);
    // The rods and their image bend with the ripples of the lacquer.
    mirror.uvNode = (mirror.uvNode as unknown as Vec2).add(tilt.mul(0.012));
    const up = dot(normalize(positionView.negate()), transformNormalToView(vec3(0, 0, 1)));
    lacquer.emissiveNode = mirror.rgb.mul(pow(up.clamp(0, 1).oneMinus(), 3).mul(0.7).add(0.1));
    const surface = new Mesh(new CircleGeometry(1, 160), lacquer);
    surface.rotation.x = -Math.PI / 2;
    scene.add(mirror.target, surface);
  }

  const brass = new MeshPhysicalNodeMaterial({ color: 0xc98f3f, metalness: 1, roughness: 0.22 });
  const wall = new Mesh(new TorusGeometry(1.02, 0.03, 24, 200).rotateX(Math.PI / 2), brass);
  scene.add(wall);

  /** The middle lines of the three rods. */
  const store = Array.from({ length: 3 * STEPS }, () => new Vector4());
  const point = vectors(store);
  const metal = new MeshPhysicalNodeMaterial({ metalness: 1, roughness: 0.2 });
  {
    const s = (positionGeometry.x as unknown as Float).mul(STEPS - 1).add(0.5);
    const turn = positionGeometry.y as unknown as Float;

    const at = (by: number) =>
      point(
        int(instanceIndex)
          .mul(STEPS)
          .add(int(clamp(s.add(by), 0, STEPS - 1))) as unknown as Int,
      ).xyz;
    const along = normalize(at(1).sub(at(-1)));
    const side = normalize(cross(along, vec3(0, 0, 1))).toVar();
    const out = side
      .mul(cos(turn))
      .add(cross(along, side).mul(sin(turn)))
      .toVar();
    // Rounded at the upper end.
    const end = (positionGeometry.x as unknown as Float).sub(0.965).div(0.035).clamp(0, 1);
    metal.positionNode = at(0).add(out.mul(sqrt(end.mul(end).oneMinus()).mul(ROD)));
    metal.normalNode = normalize(varying(transformNormalToView(out)));
    const which = varying(float(instanceIndex)) as unknown as Float;
    const tint = (i: number, colour: [number, number, number]) =>
      vec3(...colour).mul(which.sub(i).abs().lessThan(0.5).select(1, 0));
    metal.colorNode = tint(0, [0.95, 0.62, 0.24])
      .add(tint(1, [0.92, 0.9, 0.88]))
      .add(tint(2, [0.88, 0.4, 0.26]));
    const three = new InstancedMesh(grid(STEPS - 1, 24), metal, 3);
    three.frustumCulled = false;
    scene.add(three);
  }
  scene.scale.setScalar(RADIUS);

  function set(way: Way, time: number) {
    halves.value = time;
    braid.value = way === 'braid' ? 1 : 0;
    for (let i = 0; i < STEPS; i++) {
      const height = ((i / (STEPS - 1)) * 1.02 - 0.02) * SHOWN * CLIMB;
      rods(way, Math.max(0, time - Math.max(0, height) / CLIMB)).forEach(([x, y], j) =>
        store[j * STEPS + i].set(x, height, -y, 0),
      );
    }
  }
  return { scene, set };
}
