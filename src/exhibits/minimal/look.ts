/** Minimal surfaces as what they are in nature, films of soap, or as porcelain with two sides. */
import {
  abs,
  attribute,
  cos,
  cross,
  dot,
  float,
  fwidth,
  instanceIndex,
  int,
  mix,
  mx_fractal_noise_float,
  normalize,
  positionView,
  positionWorld,
  pow,
  sin,
  smoothstep,
  sqrt,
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
  InstancedMesh,
  MeshPhysicalNodeMaterial,
  Scene,
  Vector4,
} from 'three/webgpu';
import { type Float, type Int, type Vec3, vectors } from '../../engines/nodes';
import { mesh } from './mesh';
import { FAMILIES, type FamilyId } from './model';
import { TILES } from './schwarz';

/** The refractive index of soapy water, and the wavelengths of red, green and blue in nanometres. */
const INDEX = 1.33;
const WAVES = [612, 549, 464] as const;

/** How much of each colour a film of this thickness reflects: light from its two sides meets, or cancels. */
function film(thickness: Float, facing: Float): Vec3 {
  const inside = sqrt(
    float(1).sub(
      facing
        .mul(facing)
        .oneMinus()
        .div(INDEX ** 2),
    ),
  );
  const path = thickness.mul(inside).mul(2 * Math.PI * INDEX);
  return pow(sin(vec3(path.div(WAVES[0]), path.div(WAVES[1]), path.div(WAVES[2]))), vec3(2));
}

export function look() {
  const scene = new Scene();
  const turn = uniform(0);
  const flows = uniform(0);
  /** Many films behind one another: each is fainter, and does not scatter the lamps like confetti. */
  const many = uniform(0);
  const rows = Array.from({ length: 3 * TILES }, () => new Vector4());
  const row = vectors(rows);

  const at = attribute<'vec3'>('position');
  const turned = at.mul(cos(turn)).sub(attribute<'vec3'>('conjugate').mul(sin(turn)));
  const first = int(instanceIndex).mul(3) as unknown as Int;
  const [x, y, z] = [0, 1, 2].map((i) => row(first.add(i) as unknown as Int).toVar());
  const moved = (v: Vec3) => vec3(dot(x.xyz, v), dot(y.xyz, v), dot(z.xyz, v));
  const position = moved(turned as unknown as Vec3).add(vec3(x.w, y.w, z.w));
  // A mirror image has its normal on the other side.
  const hand = dot(x.xyz, cross(y.xyz, z.xyz));
  const out = moved(attribute<'vec3'>('normal') as unknown as Vec3).mul(hand);
  const outwards = normalize(varying(transformNormalToView(out))) as unknown as Vec3;
  const towards = dot(outwards, normalize(positionView.negate()));
  const place = varying(attribute<'vec3'>('place')) as unknown as Vec3;

  const dress = (material: MeshPhysicalNodeMaterial) => {
    material.positionNode = position;
    material.normalNode = outwards.mul(step(0, towards).mul(2).sub(1));
    material.maskNode = place.z.lessThan(1);
    return material;
  };
  const facing = abs(towards);
  const rim = pow(facing.oneMinus(), 3);
  const edge = smoothstep(4, 1, place.z.oneMinus().div(fwidth(place.z).max(1e-6)));

  const soap = dress(
    new MeshPhysicalNodeMaterial({
      side: DoubleSide,
      metalness: 1,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    }),
  );
  // It drains: thinner above, where it is about to turn black, and it swirls.
  const swirl = mx_fractal_noise_float(
    positionWorld.mul(1.7).add(vec3(0, time.mul(-0.09).mul(flows), time.mul(0.05).mul(flows))),
    4,
    2.1,
    0.55,
  );
  const thickness = float(430).sub(positionWorld.y.mul(210)).add(swirl.mul(330)).max(12);
  const colours = film(thickness, facing).mul(many.mul(-0.55).add(1)).toVar();
  soap.colorNode = colours.mul(0.42);
  soap.emissiveNode = colours.mul(rim.mul(0.5).add(0.035)).add(edge.mul(0.7));

  soap.roughnessNode = many.mul(0.27).add(0.05);

  const porcelain = dress(
    new MeshPhysicalNodeMaterial({
      side: DoubleSide,
      roughness: 0.5,
      clearcoat: 0.35,
      clearcoatRoughness: 0.3,
    }),
  );
  const thread = (v: Float) => {
    const u = v.mul(10).toVar();
    const away = float(0.5)
      .sub(abs(u.fract().sub(0.5)))
      .div(fwidth(u).max(1e-6));
    return smoothstep(1.6, 0.3, away).mul(smoothstep(0.35, 0.1, fwidth(u)));
  };
  const lines = thread(place.x).max(thread(place.y));
  const sides = mix(vec3(0.02, 0.12, 0.42), vec3(0.85, 0.42, 0.09), step(0, towards));
  porcelain.colorNode = mix(sides, sides.mul(0.35), lines.mul(0.6));
  porcelain.emissiveNode = sides.mul(rim.mul(0.25).add(edge.mul(0.8)));

  const shapes = Object.fromEntries(
    Object.entries(FAMILIES).map(([id, family]) => [id, mesh(family)]),
  );
  const surface = new InstancedMesh(shapes.catenoid, soap, TILES);
  surface.frustumCulled = false;
  surface.rotation.x = -Math.PI / 2;
  scene.add(surface);

  function set(id: FamilyId, angle: number, soapy: boolean, moves: boolean) {
    const { copies, scale } = FAMILIES[id];
    const all = copies(angle);
    all.forEach((motion, i) =>
      motion.forEach(([a, b, c, shift], j) => rows[3 * i + j].set(a, b, c, shift * scale)),
    );
    surface.count = all.length;
    surface.geometry = shapes[id];
    surface.material = soapy ? soap : porcelain;
    turn.value = angle;
    flows.value = moves ? 1 : 0;
    many.value = id === 'schwarz' ? 1 : 0;
  }
  return { scene, set };
}
