/** A ball of glass that holds all of anti-de Sitter space, a honeycomb in it, and fireworks. */
import {
  abs,
  acos,
  atan,
  attribute,
  cameraPosition,
  cos,
  cosh,
  cross,
  dot,
  exp,
  float,
  length,
  max,
  mix,
  normalize,
  normalLocal,
  positionGeometry,
  positionLocal,
  pow,
  sin,
  sinh,
  smoothstep,
  sqrt,
  tanh,
  uniform,
  vec3,
} from 'three/tsl';
import {
  AdditiveBlending,
  BackSide,
  DoubleSide,
  FrontSide,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  IcosahedronGeometry,
  Mesh,
  MeshBasicNodeMaterial,
  MeshPhysicalNodeMaterial,
  PlaneGeometry,
  Scene,
  SphereGeometry,
} from 'three/webgpu';
import { arcs } from '../../engines/arcs';
import type { Float, Vec3 } from '../../engines/nodes';
import { honeycomb } from './model';

/** How far out the honeycomb is drawn, and how many sparks there are. */
const REACH = 3.5;
const SPARKS = 2400;
/** The rapidities of the shells of the firework, and their colours. */
const SHELLS: [number, [number, number, number]][] = [
  [0.75, [1, 0.16, 0.03]],
  [1.25, [1, 0.55, 0.08]],
  [1.9, [0.12, 0.5, 1]],
  [2.8, [0.75, 0.18, 1]],
];

export function look() {
  const time = uniform(0);
  const off = uniform(0);
  const honey = uniform(1);
  const scene = new Scene();

  /** The same as `thrown` in the model. */
  const thrown = (n: Vec3, rapidity: Float, t: Float): Vec3 => {
    const [C, S, D, E] = [cosh(rapidity), sinh(rapidity), cosh(off), sinh(off)];
    const own = atan(sin(t).mul(D), C.mul(cos(t)).sub(sin(t).mul(S).mul(n.x).mul(E))).toVar();
    const way = sin(own).mul(S).toVar();
    const at = vec3(way.mul(n.x).mul(D).add(cos(own).mul(E)), way.mul(n.y), way.mul(n.z)).toVar();
    return at.div(sqrt(dot(at, at).add(1)).add(1));
  };

  scene.add(comb(), sparks(), front(), glass(BackSide), glass(FrontSide));

  /** The honeycomb, lit softly by the room and by the sparks when they are near the middle. */
  function comb() {
    const material = new MeshPhysicalNodeMaterial({
      metalness: 1,
      roughness: 0.3,
      color: 0x5f74a8,
    });
    const mesh = arcs(-1, honeycomb(REACH), float(0.02), material, { steps: 10, sides: 7 });
    const r = length(positionLocal);
    material.emissiveNode = mix(vec3(0.02, 0.09, 0.24), vec3(0.1, 0.03, 0.2), r).mul(0.3);
    material.transparent = true;
    // What stands before the middle gives way to what happens there.
    const before = length(cameraPosition).sub(length(positionLocal.sub(cameraPosition)));
    material.opacityNode = honey.mul(smoothstep(0.75, -0.15, before).mul(0.85).add(0.12));
    return mesh;
  }

  /** Every spark is a ribbon along the last stretch of its fall. */
  function sparks() {
    const geometry = new InstancedBufferGeometry();
    geometry.copy(new PlaneGeometry(1, 1, 14, 1) as unknown as InstancedBufferGeometry);
    geometry.instanceCount = SPARKS;
    const [ways, kinds]: number[][] = [[], []];
    for (let i = 0; i < SPARKS; i++) {
      const [rapidity, colour] = SHELLS[i % SHELLS.length];
      // Spread as by chance, but the same every time; and some shine more than others.
      const [z, turn] = [1 - 2 * ((i * 0.7548776662) % 1), 2 * Math.PI * ((i * 0.5698402909) % 1)];
      const s = Math.sqrt(1 - z * z);
      const bright = 0.45 + 1.5 * ((i * 0.3819660113) % 1) ** 3;
      ways.push(s * Math.cos(turn), z, s * Math.sin(turn));
      kinds.push(...colour.map((c) => c * bright), rapidity);
    }
    geometry.setAttribute('way', new InstancedBufferAttribute(new Float32Array(ways), 3));
    geometry.setAttribute('kind', new InstancedBufferAttribute(new Float32Array(kinds), 4));
    const way = attribute<'vec3'>('way', 'vec3') as unknown as Vec3;
    const kind = attribute<'vec4'>('kind', 'vec4');

    const s = (positionGeometry.x as unknown as Float).add(0.5).toVar();
    const tail = float(0.5);
    const at = (back: Float) =>
      thrown(way, kind.w as unknown as Float, max(time.sub(back.mul(tail)), 0));
    const here = at(s.oneMinus()).toVar();
    const next = at(s.oneMinus().add(0.03)).toVar();
    const side = normalize(cross(here.sub(next).add(1e-5), here.sub(cameraPosition)));
    // Things look smaller towards the edge of the ball, as in all of hyperbolic space.
    const small = float(1).sub(dot(here, here)).mul(0.5).add(0.02);
    const material = new MeshBasicNodeMaterial({
      transparent: true,
      blending: AdditiveBlending,
      depthWrite: false,
      side: DoubleSide,
    });
    material.positionNode = here.add(
      side.mul(positionGeometry.y).mul(small).mul(s.mul(0.022).add(0.002)),
    );
    const across = float(1).sub(abs(positionGeometry.y as unknown as Float).mul(2));
    const head = pow(s, 2.4)
      .mul(1.15)
      .add(smoothstep(0.95, 1, s).mul(4));
    material.colorNode = kind.xyz.mul(head).mul(across);
    const mesh = new Mesh(geometry, material);
    mesh.frustumCulled = false;
    return mesh;
  }

  /** The front of the light that set out with the sparks. */
  function front() {
    const material = new MeshBasicNodeMaterial({
      transparent: true,
      blending: AdditiveBlending,
      depthWrite: false,
      side: DoubleSide,
    });
    material.positionNode = thrown(normalize(positionGeometry), float(7), time);
    const facing = abs(dot(normalize(positionLocal.sub(cameraPosition)), normalLocal));
    material.colorNode = vec3(0.5, 0.75, 1).mul(pow(facing.oneMinus(), 3).mul(0.09).add(0.003));
    const mesh = new Mesh(new IcosahedronGeometry(1, 24), material);
    mesh.frustumCulled = false;
    return mesh;
  }

  /** The edge of space, infinitely far away for whoever is inside. It lights up where light arrives. */
  function glass(side: typeof BackSide | typeof FrontSide) {
    const material = new MeshBasicNodeMaterial({
      transparent: true,
      blending: AdditiveBlending,
      depthWrite: false,
      side,
    });
    const n = normalize(positionLocal).toVar();
    const rim = pow(abs(dot(normalize(positionLocal.sub(cameraPosition)), n)).oneMinus(), 3.2);
    const late = time.sub(acos(n.x.mul(tanh(off)))).toVar();
    // For light that sets out again at half time from the other side.
    const again = time
      .sub(Math.PI)
      .sub(acos(n.x.negate().mul(tanh(off))))
      .toVar();
    const flash = (x: Float) =>
      exp(x.mul(x).mul(-90)).add(
        smoothstep(-0.02, 0, x)
          .mul(exp(x.mul(-5)))
          .mul(0.35),
      );
    material.colorNode = vec3(0.16, 0.34, 0.75)
      .mul(rim.mul(0.45))
      .add(
        vec3(0.7, 0.85, 1)
          .mul(flash(late).add(flash(again)))
          .mul(rim.mul(0.8).add(0.045)),
      );
    return new Mesh(new SphereGeometry(1, 128, 96), material);
  }

  return { scene, time, off, honey };
}
