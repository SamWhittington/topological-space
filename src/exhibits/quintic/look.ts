/** The slice as petals of coloured glass, one for each pair of roots of unity. */
import {
  abs,
  atan,
  cos,
  cosh,
  cross,
  faceDirection,
  float,
  fwidth,
  instanceIndex,
  mix,
  normalize,
  positionGeometry,
  positionView,
  pow,
  select,
  sin,
  sinh,
  smoothstep,
  sqrt,
  transformNormalToView,
  uniform,
  varying,
  vec3,
  vec4,
} from 'three/tsl';
import {
  BufferGeometry,
  DoubleSide,
  Float32BufferAttribute,
  InstancedMesh,
  MeshPhysicalNodeMaterial,
  Scene,
} from 'three/webgpu';
import { type Float, type Vec3, type Vec4, rimOf } from '../../engines/nodes';

export const MOST = 9;
/** How far towards infinity the petals go. */
const EDGE = 1;

/** Points (a, b), closer together towards both ends of a, where the roots are taken. */
function square(steps: number): BufferGeometry {
  const [points, index]: number[][] = [[], []];
  for (let i = 0; i <= steps; i++)
    for (let j = 0; j <= steps; j++) {
      points.push(
        (Math.PI / 4) * (1 - Math.cos((Math.PI * i) / steps)),
        EDGE * Math.sign(j / steps - 0.5) * Math.abs((2 * j) / steps - 1) ** 1.8,
        0,
      );
      if (i === steps || j === steps) continue;
      const a = i * (steps + 1) + j;
      const b = a + steps + 1;
      index.push(a, b, a + 1, b, b + 1, a + 1);
    }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(points, 3));
  geometry.setIndex(index);
  return geometry;
}

/**
 * The same as `patch` and `shadow` in the model, for petal number `which` of n * n, and then how far it is
 * to the nearest seam, where petals meet: near one it is an arc in the plane of z or of w.
 */
export function petal(n: Float, turn: Float, which: Float) {
  const root = (re: Float, im: Float, i: Float) => {
    const size = pow(sqrt(re.mul(re).add(im.mul(im))).max(1e-9), float(2).div(n)).toVar();
    // Not atan(im, re): for an im of minus zero some cards answer with half a turn.
    const angle = atan(im.div(re.max(1e-6))).toVar();
    const turned = angle
      .mul(2)
      .add(i.mul(2 * Math.PI))
      .div(n);
    const seam = size
      .mul(float(Math.PI / 2).sub(abs(angle)))
      .mul(2)
      .div(n);
    return vec3(size.mul(cos(turned)), size.mul(sin(turned)), seam);
  };
  return (a: Float, b: Float): Vec4 => {
    const z = root(cos(a).mul(cosh(b)), sin(a).mul(sinh(b)).negate(), which.div(n).floor()).toVar();
    const w = root(sin(a).mul(cosh(b)), cos(a).mul(sinh(b)), which.mod(n)).toVar();
    return vec4(z.x, z.y.mul(cos(turn)).add(w.y.mul(sin(turn))), w.x, z.z.min(w.z));
  };
}

export function look() {
  const scene = new Scene();
  const n = uniform(5);
  const turn = uniform(0);
  const glass = uniform(1);
  const which = float(instanceIndex);
  const at = petal(n, turn, which);

  const [a, b] = [positionGeometry.x, positionGeometry.y] as unknown as [Float, Float];
  const h = 0.003;
  const here = at(a, b).toVar();
  const [da, db] = [select(a.greaterThan(Math.PI / 4), -h, h), select(b.greaterThan(0), -h, h)];
  const across = cross(
    at(a.add(da), b).sub(here).xyz.div(da),
    at(a, b.add(db)).sub(here).xyz.div(db),
  );

  const material = new MeshPhysicalNodeMaterial({
    side: DoubleSide,
    transparent: true,
    roughness: 0.12,
    metalness: 0.1,
    clearcoat: 1,
    clearcoatRoughness: 0.06,
    iridescence: 1,
    iridescenceIOR: 1.6,
    iridescenceThicknessMinimum: 180,
    iridescenceThicknessMaximum: 620,
  });
  material.positionNode = here.xyz;
  const normal = normalize(
    varying(transformNormalToView(normalize(across.add(vec3(1e-7, 0, 0))))) as unknown as Vec3,
  ).mul(faceDirection);
  material.normalNode = normal;
  const [s, t] = [varying(a), varying(b)] as unknown as [Float, Float];
  const hue = varying(which.div(n).floor().sub(which.mod(n)).div(n)) as unknown as Float;
  const wave = (shift: number) =>
    cos(hue.add(shift).mul(2 * Math.PI))
      .mul(0.5)
      .add(0.5);
  const tint = mix(vec3(wave(0), wave(0.38), wave(0.7)), vec3(0.95, 0.75, 1), 0.12);
  // Threads of light along the lines of the parameters, and bands along the seams.
  const pixels = (away: Float, x: Float) => away.div(fwidth(x).max(1e-6));
  const thread = (x: Float) =>
    smoothstep(2.2, 0.4, pixels(float(0.5).sub(abs(x.fract().sub(0.5))), x)).mul(
      smoothstep(0.4, 0.1, fwidth(x)),
    );
  const lines = thread(s.mul(16 / Math.PI)).max(thread(t.mul(4)));
  const edge = varying(here.w).min(float(EDGE).sub(abs(t)).mul(2.8).div(n));
  const seam = smoothstep(0.016, 0.007, edge);
  const facing = abs(normal.dot(normalize(positionView)));
  const rim = rimOf(facing, 2.5);
  material.colorNode = tint.mul(0.85);
  material.emissiveNode = tint
    .mul(lines.mul(0.22).add(rim.mul(0.5)))
    .add(vec3(1, 0.85, 0.6).mul(seam.mul(0.5)));
  material.opacityNode = mix(
    1,
    rim.mul(0.55).add(lines.mul(0.3)).add(seam.mul(0.5)).add(0.3).min(1),
    glass,
  );
  // All petals are drawn, always in the same order, so that nothing jumps as it turns.
  material.depthWrite = false;

  const mesh = new InstancedMesh(square(48), material, MOST * MOST);
  mesh.frustumCulled = false;
  scene.add(mesh);

  function set(degree: number, angle: number, clear: boolean) {
    n.value = degree;
    turn.value = angle;
    glass.value = clear ? 1 : 0;
    material.depthWrite = !clear;
    mesh.count = degree * degree;
  }
  return { scene, set };
}
