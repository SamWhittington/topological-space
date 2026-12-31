/** A silken rope over black glass. */
import {
  cos,
  distance,
  exp,
  float,
  mix,
  normalView,
  positionView,
  positionWorld,
  pow,
  reflector,
  sin,
  smoothstep,
  uniform,
  vec3,
} from 'three/tsl';
import {
  CircleGeometry,
  Mesh,
  MeshBasicNodeMaterial,
  MeshPhysicalNodeMaterial,
  Scene,
  SphereGeometry,
  Vector3,
} from 'three/webgpu';
import type { Float } from '../../engines/nodes';
import { threads } from '../../engines/threads';
import { DRAWINGS, type Moment, moment, rope } from './model';

const SCALE = 1.42;
const RADIUS = 0.036;
/** How high a strand goes over another, and how high all of it lies over the glass. */
const RISE = 0.047;
const OVER = 0.16;
const STEPS = 961;

/** So many points as the tube has, evenly spread over a closed path, and the length of it. */
function spread(path: readonly (readonly [number, number, number])[]) {
  const far = [0];
  path.forEach((p, i) => {
    const q = path[(i + 1) % path.length];
    far.push(far[i] + Math.hypot(q[0] - p[0], q[1] - p[1], RISE * (q[2] - p[2])));
  });
  let i = 0;
  const points = Array.from({ length: STEPS }, (_, j) => {
    const at = (far[path.length] * j) / (STEPS - 1);
    while (i < path.length - 1 && far[i + 1] < at) i++;
    const s = (at - far[i]) / (far[i + 1] - far[i]);
    const [p, q] = [path[i], path[(i + 1) % path.length]];
    const [x, y, z] = [0, 1, 2].map((k) => p[k] + s * (q[k] - p[k]));
    return [x, z * RISE + OVER, -y] as const;
  });
  return { points, long: far[path.length] };
}

export function look() {
  const scene = new Scene();
  const [thick, spark] = [uniform(1), uniform(0)];
  const spot = uniform(new Vector3());

  const silk = new MeshPhysicalNodeMaterial({ metalness: 0.35, roughness: 0.38, sheen: 1 });
  const strand = threads(1, STEPS, () => thick.mul(RADIUS), silk, 20);
  /** How often the cords go round on the whole way. */
  const turns = uniform(150);
  const twist = strand.s.mul(turns).mul(2 * Math.PI);
  // Three cords laid about one another, in two colours that change slowly along the rope.
  const cord = sin(twist.add(strand.turn.mul(3))).toVar();
  const groove = smoothstep(-1, -0.35, cord);
  const along = cos(strand.s.mul(2 * Math.PI))
    .mul(0.5)
    .add(0.5);
  const tint = mix(vec3(0.95, 0.42, 0.12), vec3(0.2, 0.42, 0.95), along);
  silk.colorNode = tint.mul(groove.mul(0.75).add(0.25));
  silk.roughnessNode = float(0.6).sub(groove.mul(0.25));
  const near = exp(distance(positionWorld, spot).mul(-10)).toVar();
  const facing = normalView.dot(positionView.normalize().negate()).clamp(0, 1);
  silk.emissiveNode = tint
    .mul(pow(facing.oneMinus(), 3).mul(0.25).add(0.03))
    .add(vec3(1, 0.36, 0.12).mul(near.mul(1.1)))
    .add(vec3(1, 0.86, 0.66).mul(near.mul(spark).mul(3.2)))
    .add(tint.mul(thick.oneMinus()).mul(2));

  const mirror = reflector({ resolutionScale: 0.5 });
  mirror.target.rotateX(-Math.PI / 2);
  const glass = new MeshPhysicalNodeMaterial({ roughness: 0.4, metalness: 0.3 });
  glass.colorNode = vec3(0.006, 0.008, 0.016);
  const r = positionWorld.xz.length();
  glass.emissiveNode = mirror.rgb
    .mul(0.35)
    .add(
      vec3(0.5, 0.2, 0.07).mul(
        exp(distance(positionWorld, spot).mul(-4)).mul(spark.mul(0.8).add(0.12)),
      ),
    )
    .mul(smoothstep(2.6, 1.7, r));
  glass.transparent = true;
  glass.opacityNode = smoothstep(2.6, 1.7, r);
  const floor = new Mesh(new CircleGeometry(2.6, 96).rotateX(-Math.PI / 2), glass);

  // The light that jumps over as the strands pass through one another.
  const flash = new MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
  flash.colorNode = vec3(1, 0.85, 0.6).mul(6);
  flash.opacityNode = pow(facing as unknown as Float, 3).mul(spark);
  const star = new Mesh(new SphereGeometry(0.075, 24, 16), flash);
  scene.add(mirror.target, floor, strand.mesh, star);
  strand.mesh.scale.setScalar(SCALE);

  function path({ drawing, changed }: Moment) {
    const own = DRAWINGS[drawing];
    if (own)
      return rope(own, 12, (crossing, over) => {
        const height = Math.cos(Math.PI * changed(crossing));
        return over ? height : -height;
      });
    // What is left: a ring.
    return Array.from({ length: 240 }, (_, i) => {
      const a = (2 * Math.PI * i) / 240;
      return [0.72 * Math.cos(a), 0.72 * Math.sin(a), 0] as const;
    });
  }

  let shown = '';
  function set(time: number) {
    const now = moment(time);
    const key = `${now.drawing} ${now.at} ${now.at === null ? '' : now.changed(now.at)}`;
    if (key !== shown) {
      const { points, long } = spread(path(now));
      strand.set(0, points);
      turns.value = Math.round(long * 9);
    }
    shown = key;
    thick.value = now.thick;
    spark.value = now.spark;
    const own = DRAWINGS[now.drawing];
    const i = own && now.at !== null ? own.crossings.findIndex((c) => c === now.at) : -1;
    if (i >= 0) {
      const [x, y] = own.points[2 * i + 1];
      spot.value.set(x * SCALE, OVER * SCALE, -y * SCALE);
    } else spot.value.set(0, -40, 0);
    star.position.copy(spot.value);
  }
  return { scene, set };
}
