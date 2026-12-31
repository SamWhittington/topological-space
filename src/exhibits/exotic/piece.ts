/** The curves that are taken out of C^2, as sheets of glass in four dimensions, of which three are seen. */
import {
  abs,
  cos,
  cross,
  dot,
  exp,
  float,
  fwidth,
  length,
  normalize,
  positionGeometry,
  positionView,
  pow,
  sin,
  smoothstep,
  step,
  transformNormalToView,
  uniform,
  varying,
  vec2,
  vec3,
  vec4,
} from 'three/tsl';
import { DoubleSide, Group, Mesh, MeshPhysicalNodeMaterial, type Node } from 'three/webgpu';
import { grid } from '../../engines/arcs';
import type { Float, Vec3, Vec4 } from '../../engines/nodes';

type Vec2 = Node<'vec2'>;
/** How far from the middle the curves are followed. */
const FAR = 2.6;

const one = vec2(1, 0);
const inverse = (z: Vec2) => vec2(z.x, z.y.negate()).div(dot(z, z).max(1e-6));

/** Each as u1 and u2 for a point w of the plane; where w = 0 belongs to it as well, it is whole. */
const CURVES: { colour: [number, number, number]; at: (w: Vec2) => Vec4; whole: boolean }[] = [
  // u1 = 0
  { colour: [0.75, 0.78, 0.95], at: (w) => vec4(0, 0, w), whole: true },
  // u2 = 1
  { colour: [1, 0.55, 0.16], at: (w) => vec4(w, one), whole: true },
  // u1 u2 = 1
  { colour: [0.2, 0.72, 1], at: (w) => vec4(w, inverse(w)), whole: false },
  // (1 + u1) u2 = 1
  { colour: [0.95, 0.3, 0.62], at: (w) => vec4(w.sub(one), inverse(w)), whole: false },
];

export function piece() {
  const group = new Group();
  const turn = uniform(0);
  /** Three of the four dimensions, after u2 is turned, and so tilted that no curve is seen on its edge. */
  const seen = (p: Vec4): Vec3 => {
    const [up, aside] = [
      p.z.mul(cos(turn)).add(p.w.mul(sin(turn))),
      p.w.mul(cos(turn)).sub(p.z.mul(sin(turn))),
    ];
    return vec3(p.x, up, p.y.mul(0.8).add(aside.mul(0.6))).mul(0.5);
  };

  for (const { colour, at, whole } of CURVES) {
    const x = positionGeometry.x as unknown as Float;
    // By the size of w, or by its logarithm.
    const s = whole ? x.mul(FAR * 1.1).add(1e-4) : x.mul(2).sub(1).mul(Math.log(FAR));
    const size = (ds: number) => (whole ? s.add(ds) : exp(s.add(ds)));
    const around = positionGeometry.y as unknown as Float;
    const place = (ds: number, da: number) => {
      const a = around.add(da);
      return seen(at(vec2(cos(a), sin(a)).mul(size(ds))));
    };
    const here = place(0, 0).toVar();
    const across = cross(place(0.01, 0).sub(here), place(0, 0.01).sub(here));
    const material = new MeshPhysicalNodeMaterial({
      side: DoubleSide,
      transparent: true,
      depthWrite: false,
      roughness: 0.15,
      metalness: 0.1,
      clearcoat: 1,
    });
    material.positionNode = here;
    const outwards = normalize(
      varying(transformNormalToView(normalize(across.add(vec3(1e-7, 0, 0))))),
    ) as unknown as Vec3;
    const towards = dot(outwards, normalize(positionView.negate()));
    material.normalNode = outwards.mul(step(0, towards).mul(2).sub(1));
    const tint = vec3(...colour);
    const thread = (x: Float, count: number) => {
      const u = varying(x.mul(count)) as unknown as Float;
      const away = float(0.5).sub(abs(u.fract().sub(0.5)));
      return smoothstep(2, 0.4, away.div(fwidth(u).max(1e-6))).mul(
        smoothstep(0.5, 0.15, fwidth(u)),
      );
    };
    const lines = thread(s, whole ? 3 : 5).max(thread(around, 12 / Math.PI));
    // The sheets go on for ever: here they fade.
    const p = varying(length(at(vec2(cos(around), sin(around)).mul(size(0))))) as unknown as Float;
    const fade = smoothstep(FAR * 1.12, FAR * 0.55, p);
    const rim = pow(abs(towards).oneMinus(), 2.5);
    material.colorNode = tint.mul(0.6);
    material.emissiveNode = tint.mul(lines.mul(0.45).add(rim.mul(0.5)).add(0.03));
    material.opacityNode = fade.mul(lines.mul(0.35).add(rim.mul(0.45)).add(0.2)).min(1);
    const mesh = new Mesh(grid(72, 96), material);
    mesh.frustumCulled = false;
    group.add(mesh);
  }
  return { group, turn };
}
