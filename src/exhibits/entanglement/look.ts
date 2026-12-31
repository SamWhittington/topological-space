/** A ball of hyperbolic space with two glowing regions on its edge, and films of soap that they span. */
import {
  abs,
  cameraPosition,
  cos,
  dot,
  float,
  int,
  mix,
  mx_fractal_noise_float,
  normalize,
  normalWorld,
  positionGeometry,
  positionView,
  positionWorld,
  pow,
  sin,
  smoothstep,
  step,
  time,
  transformNormalToView,
  uniform,
  varying,
  vec3,
} from 'three/tsl';
import {
  AdditiveBlending,
  DoubleSide,
  Mesh,
  MeshBasicNodeMaterial,
  MeshPhysicalNodeMaterial,
  Scene,
  SphereGeometry,
  Vector4,
} from 'three/webgpu';
import { grid } from '../../engines/arcs';
import { film } from '../../engines/film';
import { type Float, type Int, type Vec3, vectors } from '../../engines/nodes';
import { inBall, type Pair, tube } from './model';

const COUNT = 121;
const RADIUS = 1.3;

/** A film that is round about the middle line, from its profile. `there` is 1 where it is real, 0 where it only could be. */
function round(flows: Float) {
  const store = Array.from({ length: COUNT }, () => new Vector4());
  const profile = vectors(store);
  const [there, flash] = [uniform(1), uniform(0)];
  const turn = positionGeometry.y as unknown as Float;
  const own = profile(
    int((positionGeometry.x as unknown as Float).mul(COUNT - 1).add(0.5)) as unknown as Int,
  ).toVar();
  const about = (along: Float, out: Float) => vec3(along, out.mul(cos(turn)), out.mul(sin(turn)));
  const material = new MeshPhysicalNodeMaterial({
    side: DoubleSide,
    metalness: 1,
    roughness: 0.06,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });
  material.positionNode = about(own.y, own.x);
  const outwards = normalize(
    varying(transformNormalToView(about(own.w, own.z))),
  ) as unknown as Vec3;
  const towards = dot(outwards, normalize(positionView.negate()));
  material.normalNode = outwards.mul(step(0, towards).mul(2).sub(1));
  const facing = abs(towards);
  const rim = pow(facing.oneMinus(), 3);
  const swirl = mx_fractal_noise_float(
    positionWorld.mul(1.9).add(vec3(0, time.mul(-0.08).mul(flows), 0)),
    4,
    2.1,
    0.55,
  );
  const thickness = float(420).sub(positionWorld.y.mul(190)).add(swirl.mul(320)).max(15);
  const colours = film(thickness, facing);
  material.colorNode = colours.mul(0.4).mul(there);
  const lines = pow(abs(cos(varying(turn).mul(12) as unknown as Float)), 60);
  const could = vec3(0.3, 0.42, 0.7).mul(lines.mul(0.1).add(rim.mul(0.12)));
  material.emissiveNode = mix(could, colours.mul(rim.mul(0.5).add(0.06)), there).add(
    vec3(1, 0.8, 0.55).mul(flash.mul(rim.add(0.15))),
  );
  const mesh = new Mesh(grid(COUNT - 1, 96), material);
  mesh.frustumCulled = false;

  /** Puts up a profile of points (rho, zeta), moved along the middle line. */
  function set(points: Pair[], by: number) {
    const ball = points.map(([rho, zeta]) => inBall([rho, zeta + by]));
    ball.forEach(([x, y], i) => {
      const [a, b] = [ball[Math.max(0, i - 1)], ball[Math.min(COUNT - 1, i + 1)]];
      const size = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      store[i].set(x, y, (b[1] - a[1]) / size, -(b[0] - a[0]) / size);
    });
  }
  return { mesh, set, there, flash };
}

export function look() {
  const scene = new Scene();
  const flows = uniform(0);
  const [joined, left, right] = [round(flows), round(flows), round(flows)];

  const glass = new MeshBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    side: DoubleSide,
  });
  /** Where the regions begin on the middle line of the ball's edge. */
  const [from, to] = [uniform(-0.3), uniform(0.3)];
  const facing = abs(dot(normalWorld, normalize(cameraPosition.sub(positionWorld)))).clamp(0, 1);
  const along = varying(positionGeometry.x) as unknown as Float;
  const region = (far: Float, light: Vec3) => {
    const inside = smoothstep(-0.004, 0.004, far);
    const edge = smoothstep(0.022, 0.002, abs(far));
    return light.mul(inside.mul(facing.oneMinus().mul(0.22).add(0.035)).add(edge.mul(0.75)));
  };
  glass.colorNode = vec3(0.14, 0.3, 0.75)
    .mul(pow(facing.oneMinus(), 3).mul(0.5).add(0.008))
    .add(region(from.sub(along), vec3(1, 0.5, 0.14)))
    .add(region(along.sub(to), vec3(0.12, 0.72, 0.95)));
  const ball = new Mesh(new SphereGeometry(1, 160, 96), glass);
  scene.add(left.mesh, right.mesh, joined.mesh, ball);
  scene.scale.setScalar(RADIUS);

  /** Regions at a distance, moved along; the tube if there is one, and the share in which it is real. */
  function set(
    distance: number,
    by: number,
    waist: number | null,
    share: number,
    flash: number,
    moves: boolean,
  ) {
    const sheet = (zeta: number) =>
      Array.from({ length: COUNT }, (_, i): Pair => [((3.4 * i) / (COUNT - 1)) ** 2, zeta]);
    left.set(sheet(-distance / 2), by);
    right.set(sheet(distance / 2), by);
    if (waist !== null) joined.set(tube(waist, COUNT), by);
    joined.mesh.visible = waist !== null;
    joined.there.value = share;
    for (const one of [left, right]) one.there.value = 1 - share;
    for (const one of [left, right, joined]) one.flash.value = flash;
    from.value = Math.tanh(by - distance / 2);
    to.value = Math.tanh(by + distance / 2);
    flows.value = moves ? 1 : 0;
  }
  return { scene, set };
}
