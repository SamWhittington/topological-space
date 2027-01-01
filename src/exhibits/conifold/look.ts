/** The two slices as horns of glass, and the spheres in the middle as rings of light. */
import {
  cos,
  dot,
  exp,
  float,
  fwidth,
  instanceIndex,
  mix,
  normalize,
  positionGeometry,
  positionView,
  sin,
  smoothstep,
  sqrt,
  step,
  transformNormalToView,
  uniform,
  varying,
  vec3,
} from 'three/tsl';
import {
  DoubleSide,
  InstancedMesh,
  Mesh,
  MeshBasicNodeMaterial,
  MeshPhysicalNodeMaterial,
  Scene,
  SphereGeometry,
  TorusGeometry,
} from 'three/webgpu';
import { grid } from '../../engines/arcs';
import { type Float, type Vec3, rimOf } from '../../engines/nodes';
import { shapeAt } from './model';

const GOLD = vec3(1, 0.52, 0.12);
const BLUE = vec3(0.14, 0.55, 1);
/** How far the horns are followed. */
const FAR = 1.75;

export function look() {
  const scene = new Scene();
  const [three, two] = [uniform(0), uniform(0)];

  /** Four horns: two of each slice, either way from the middle. */
  const kind = float(instanceIndex).mod(2);
  const way = float(instanceIndex).div(2).floor().mul(-2).add(1);
  const t = (positionGeometry.x as unknown as Float).mul(FAR).toVar();
  const turn = positionGeometry.y as unknown as Float;
  const [own, other] = [mix(three, two, kind), mix(two, three, kind)];
  const r = sqrt(t.mul(t).add(own.mul(own)).add(1e-8)).toVar();
  const high = sqrt(t.mul(t).add(other.mul(other)).add(1e-8)).toVar();
  // The first slice stands upright, the second lies along x; both have the third direction in common.
  const set3 = (along: Float, c: Float, s: Float): Vec3 =>
    mix(vec3(c, along, s), vec3(along, s, c), kind) as unknown as Vec3;
  const material = new MeshPhysicalNodeMaterial({
    side: DoubleSide,
    transparent: true,
    depthWrite: false,
    roughness: 0.14,
    metalness: 0.1,
    clearcoat: 1,
    clearcoatRoughness: 0.1,
  });
  material.positionNode = set3(high.mul(way), r.mul(cos(turn)), r.mul(sin(turn)));
  // Across the surface r^2 - high^2 = const.
  const out = normalize(set3(high.mul(way).negate(), r.mul(cos(turn)), r.mul(sin(turn))));
  const outwards = normalize(varying(transformNormalToView(out))) as unknown as Vec3;
  const towards = dot(outwards, normalize(positionView.negate()));
  material.normalNode = outwards.mul(step(0, towards).mul(2).sub(1));
  const tint = varying(mix(GOLD, BLUE, kind)) as unknown as Vec3;
  // On a silhouette the card may follow a triangle beyond its edge, where this would be negative.
  const far = (varying(t) as unknown as Float).clamp(0, FAR);
  const thread = (x: Float) => {
    const u = varying(x) as unknown as Float;
    const away = float(0.5).sub(u.fract().sub(0.5).abs());
    return smoothstep(2, 0.4, away.div(fwidth(u).max(1e-6))).mul(smoothstep(0.5, 0.15, fwidth(u)));
  };
  const lines = thread(t.mul(4)).max(thread(turn.mul(12 / Math.PI)));
  const rim = rimOf(towards, 2.5);
  const fade = smoothstep(FAR, FAR * 0.6, far);
  material.colorNode = tint.mul(0.7);
  material.emissiveNode = tint.mul(
    lines
      .mul(0.4)
      .add(rim.mul(0.5))
      .add(exp(far.mul(-5)).mul(0.5))
      .add(0.03),
  );
  material.opacityNode = fade.mul(lines.mul(0.35).add(rim.mul(0.45)).add(0.22)).min(1);
  const horns = new InstancedMesh(grid(64, 96), material, 4);
  horns.frustumCulled = false;
  scene.add(horns);

  const ring = (colour: Vec3) => {
    const light = new MeshBasicNodeMaterial();
    light.colorNode = colour.mul(3.4);
    const mesh = new Mesh(new TorusGeometry(1, 0.012, 12, 160), light);
    scene.add(mesh);
    return mesh;
  };
  const [gold, blue] = [ring(GOLD), ring(BLUE)];
  gold.rotation.x = Math.PI / 2;
  blue.rotation.y = Math.PI / 2;
  const hot = new MeshBasicNodeMaterial();
  hot.colorNode = vec3(6, 5.5, 5);
  const point = new Mesh(new SphereGeometry(0.035, 24, 16), hot);
  scene.add(point);

  function set(dial: number) {
    const shape = shapeAt(dial);
    [three.value, two.value] = [shape.three, shape.two];
    for (const [mesh, size] of [
      [gold, shape.three],
      [blue, shape.two],
    ] as const) {
      mesh.visible = size > 0.01;
      // As thick as ever, however small the ring.
      mesh.scale.set(size || 1, size || 1, 1);
    }
    point.scale.setScalar(Math.max(0.001, 1 - Math.abs(dial) * 8));
  }
  return { scene, set };
}
