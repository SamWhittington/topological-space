/** Lines of light in the disc. Along each run lights, one for every time that its loop goes round. */
import {
  attribute,
  cos,
  cosh,
  dot,
  exp,
  float,
  fract,
  length,
  mix,
  normalize,
  positionGeometry,
  sin,
  smoothstep,
  sqrt,
  uniform,
  uv,
  varying,
  vec2,
  vec3,
} from 'three/tsl';
import {
  AdditiveBlending,
  CircleGeometry,
  DynamicDrawUsage,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicNodeMaterial,
  type Node,
  PlaneGeometry,
  Scene,
} from 'three/webgpu';
import type { Float, Vec3, Vec4 } from '../../engines/nodes';
import type { Loop } from './model';
import { weave } from './weave';

type Vec2 = Node<'vec2'>;
const MOST = { lines: 9000, disks: 400 };
/** Of a line with its glow, in the lengths of the hyperbolic plane, and how far lines are followed. */
const WIDE = 0.11;
const FAR = 5.2;
const SCALE = 1.5;

export function look(loops: readonly Loop[]) {
  const scene = new Scene();
  const time = uniform(0);
  /** The loop that is lit alone, or -1. */
  const only = uniform(-1);

  const geometry = new InstancedBufferGeometry();
  geometry.copy(new PlaneGeometry(1, 1, 40, 2) as unknown as InstancedBufferGeometry);
  const [ways, kinds] = [0, 1].map(() => {
    const list = new InstancedBufferAttribute(new Float32Array(4 * MOST.lines), 4);
    list.setUsage(DynamicDrawUsage);
    return list;
  });
  geometry.setAttribute('way', ways);
  geometry.setAttribute('kind', kinds);
  const light = new MeshBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: AdditiveBlending,
  });
  {
    const way = attribute<'vec4'>('way') as unknown as Vec4;
    const kind = attribute<'vec4'>('kind') as unknown as Vec4;
    const ring = (a: Float): Vec2 => vec2(cos(a), sin(a));
    const [u, v] = [ring(way.y as Float).toVar(), ring(way.x as Float).toVar()];
    const t = (positionGeometry.x as unknown as Float).mul(2 * FAR).toVar();
    const place = (s: Float): Vec2 => {
      const k = u
        .mul(exp(s))
        .add(v.mul(exp(s.negate())))
        .div(cosh(s).mul(2))
        .toVar();
      // 1 - |k|^2, without the difference of nearly equal numbers.
      const left = dot(u, v)
        .oneMinus()
        .div(cosh(s).mul(cosh(s)).mul(2));
      return k.div(sqrt(left).add(1));
    };
    const at = place(t).toVar();
    const along = normalize(place(t.add(0.01)).sub(place(t.sub(0.01))));
    const small = dot(at, at).oneMinus().div(2);
    const side = vec2(along.y.negate(), along.x);
    const p = at.add(side.mul(positionGeometry.y).mul(small).mul(WIDE));
    light.positionNode = vec3(p.x, 0, p.y.negate());

    const across = varying(positionGeometry.y).mul(2).abs() as unknown as Float;
    const far = varying(t) as unknown as Float;
    const own = varying(way) as unknown as Vec4;
    const [hue, weight, number] = [varying(kind.x), varying(kind.y), varying(kind.z)];
    const wheel = (shift: number) => cos(hue.add(shift)).mul(0.5).add(0.5);
    const tint = vec3(wheel(0), wheel(-2.1).mul(0.85), wheel(2.1)).mul(0.85).add(0.15);
    const core = smoothstep(0.16, 0.05, across);
    const glow = exp(across.mul(-5)).mul(smoothstep(1, 0.5, across));
    // How long ago a light was here, in the lengths of the plane.
    const ago = fract(time.sub(far.sub(own.z)).div(own.w)).mul(own.w);
    const pulse = exp(ago.mul(-5));
    const lit = mix(
      float(1),
      number.sub(only).abs().lessThan(0.5).select(5, 0.12),
      only.greaterThan(-0.5).select(1, 0),
    );
    light.colorNode = tint
      .mul(core.mul(0.2).add(glow.mul(0.03)))
      .mul(weight)
      .add(
        mix(tint, vec3(1, 1, 1), 0.55)
          .mul(pulse)
          .mul(core.mul(0.9).add(glow.mul(0.16))),
      )
      .mul(lit) as unknown as Vec3;
  }
  const lines = new Mesh(geometry, light);
  lines.frustumCulled = false;

  const shade = new MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
  const r = length(uv().sub(0.5)).mul(2);
  const edge = smoothstep(0.9, 0.985, r).mul(smoothstep(1, 0.99, r));
  shade.colorNode = vec3(0.95, 0.62, 0.25).mul(edge.mul(0.45).add(0.004));
  shade.opacityNode = smoothstep(1, 0.97, r).mul(0.9);
  const disks = new InstancedMesh(
    new CircleGeometry(1, 48).rotateX(-Math.PI / 2),
    shade,
    MOST.disks,
  );
  disks.frustumCulled = false;

  const ground = new MeshBasicNodeMaterial();
  const q = length(uv().sub(0.5)).mul(2);
  ground.colorNode = mix(vec3(0.008, 0.012, 0.03), vec3(0.02, 0.05, 0.13), q.mul(q).mul(q)).add(
    vec3(0.25, 0.5, 1).mul(smoothstep(0.985, 0.995, q).mul(smoothstep(1, 0.997, q))),
  );
  const plate = new Mesh(new CircleGeometry(1.004, 200).rotateX(-Math.PI / 2), ground);
  plate.position.y = -0.002;
  disks.renderOrder = 1;
  lines.renderOrder = 2;
  scene.add(plate, disks, lines);
  scene.scale.setScalar(SCALE);

  function set(belt: number, twist: number) {
    const all = weave(belt, twist, loops);
    const count = Math.min(all.lines.length, MOST.lines);
    for (let i = 0; i < count; i++) {
      const { from, to, start, length: long, loop } = all.lines[i];
      const { p, q: turns } = loops[loop];
      ways.setXYZW(i, from, to, start, long);
      // Opposite ways round are one loop, so the wheel of colours is gone through twice.
      kinds.setXYZW(i, 2 * Math.atan2(turns, p) + 0.4, 1 / (1 + 0.1 * long), loop, 0);
    }
    geometry.instanceCount = count;
    ways.needsUpdate = true;
    kinds.needsUpdate = true;
    const place = new Matrix4();
    disks.count = Math.min(all.disks.length, MOST.disks);
    all.disks.slice(0, MOST.disks).forEach(({ angle, radius }, i) => {
      const far = 1 - radius;
      disks.setMatrixAt(
        i,
        place
          .makeScale(radius, 1, radius)
          .setPosition(far * Math.cos(angle), 0, -far * Math.sin(angle)),
      );
    });
    disks.instanceMatrix.needsUpdate = true;
  }
  return { scene, set, time, only };
}
