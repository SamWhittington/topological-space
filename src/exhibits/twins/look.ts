/** The twins side by side, in the colours of their curvature, and on each the same two lights. */
import {
  attribute,
  cameraPosition,
  cross,
  dot,
  float,
  fwidth,
  instanceIndex,
  mix,
  normalize,
  positionWorld,
  pow,
  smoothstep,
  step,
  transformNormalToView,
  uniform,
  uv,
  varying,
  vec3,
} from 'three/tsl';
import {
  BufferAttribute,
  BufferGeometry,
  DoubleSide,
  InstancedMesh,
  Matrix4,
  MeshBasicNodeMaterial,
  MeshPhysicalNodeMaterial,
  Scene,
  SphereGeometry,
  Vector3,
} from 'three/webgpu';
import type { Float, Vec3 } from '../../engines/nodes';
import { threads } from '../../engines/threads';
import { type Parts, type Triple, twin } from './model';
import { curvature, LONG, net, ROUND } from './pair';

/** From the middle of the picture to that of a twin, and how large either is drawn. */
const ASIDE = 1.12;
const LARGE = 0.98;

export function look() {
  const scene = new Scene();
  const { parts, stand, middle } = net();
  const e = uniform(0);
  const [scale, one, other] = [uniform(1), uniform(new Vector3()), uniform(new Vector3())];

  const geometry = new BufferGeometry();
  for (const name of ['same', 'square', 'part', 'from', 'normal'] as const)
    geometry.setAttribute(
      // WGSL keeps `from` for itself.
      { same: 'position', from: 'source' }[name as string] ?? name,
      new BufferAttribute(new Float32Array(parts.flatMap((p) => stand(p[name]))), 3),
    );
  geometry.setAttribute(
    'uv',
    new BufferAttribute(
      new Float32Array(
        parts.flatMap((_, n) => [(n % (ROUND + 1)) / ROUND, Math.floor(n / (ROUND + 1)) / LONG]),
      ),
      2,
    ),
  );
  const bends = new BufferAttribute(new Float32Array(parts.length), 1);
  geometry.setAttribute('bend', bends);
  const index: number[] = [];
  for (let j = 0; j < LONG; j++)
    for (let i = 0; i < ROUND; i++) {
      const a = j * (ROUND + 1) + i;
      const b = a + ROUND + 1;
      index.push(a, a + 1, b, b, a + 1, b + 1);
    }
  geometry.setIndex(index);

  const three = (name: string) => attribute<'vec3'>(name) as unknown as Vec3;
  const sign = float(instanceIndex).mul(-2).add(1).toVar();
  const own = e.mul(sign).toVar();
  const lacquer = new MeshPhysicalNodeMaterial({
    side: DoubleSide,
    roughness: 0.3,
    metalness: 0.25,
    clearcoat: 0.7,
    clearcoatRoughness: 0.2,
    transparent: true,
    depthWrite: false,
  });
  const place = three('position')
    .add(three('square').mul(e.mul(e)))
    .add(three('part').mul(own.mul(2)));
  lacquer.positionNode = place
    .sub(mix(one, other, float(instanceIndex)))
    .mul(scale)
    .add(vec3(sign.mul(-ASIDE), 0, 0));
  // The normal is turned by the quaternion e + f: q^-1 n q, for q = own + from.
  const [f, n] = [three('source'), three('normal')];
  const size = own.mul(own).add(dot(f, f));
  const turned = n
    .mul(own.mul(own).sub(dot(f, f)))
    .add(f.mul(dot(f, n).mul(2)))
    .sub(cross(f, n).mul(own.mul(2)))
    .div(size);
  const outwards = normalize(varying(transformNormalToView(turned))) as unknown as Vec3;
  const eye = normalize(
    varying(transformNormalToView(cameraPosition.sub(positionWorld))),
  ) as unknown as Vec3;
  const towards = dot(outwards, eye);
  lacquer.normalNode = outwards.mul(step(0, towards).mul(2).sub(1));

  const bend = varying(attribute<'float'>('bend')) as unknown as Float;
  // Through these colours in turn, from the strongest bend to the one side to the strongest to the other.
  const steps = [
    vec3(0.16, 0.1, 0.75),
    vec3(0.05, 0.42, 0.95),
    vec3(0.2, 0.85, 0.75),
    vec3(1, 0.72, 0.2),
    vec3(1, 0.25, 0.1),
  ];
  const tone = steps
    .slice(1)
    .reduce<Vec3>(
      (sum, colour, i) => mix(sum, colour, smoothstep(i / 4, (i + 1) / 4, bend)) as unknown as Vec3,
      steps[0],
    )
    .toVar();
  const thread = (x: Float, count: number) => {
    const u = x.mul(count).toVar();
    const away = float(0.5).sub(u.fract().sub(0.5).abs());
    return smoothstep(1.9, 0.5, away.div(fwidth(u).max(1e-6))).mul(smoothstep(0.6, 0.2, fwidth(u)));
  };
  const lines = thread(uv().x as unknown as Float, 12).max(thread(uv().y as unknown as Float, 48));
  const rim = pow(towards.abs().oneMinus(), 2);
  lacquer.colorNode = tone.mul(0.75);
  lacquer.emissiveNode = tone.mul(rim.mul(0.45).add(lines.mul(0.5)).add(0.06));
  lacquer.opacityNode = rim.mul(0.5).add(lines.mul(0.35)).add(0.34).min(1);
  const both = new InstancedMesh(geometry, lacquer, 2);
  both.frustumCulled = false;
  scene.add(both);

  const bright = new MeshBasicNodeMaterial();
  bright.colorNode = vec3(3.2, 2.9, 2.2);
  const lights = new InstancedMesh(new SphereGeometry(0.035, 24, 16), bright, 4);
  const ray = new MeshPhysicalNodeMaterial({ roughness: 0.6 });
  ray.colorNode = vec3(0);
  ray.emissiveNode = vec3(1.6, 1.3, 0.8);
  const beams = threads(2, 2, () => float(0.006), ray, 8);
  lights.frustumCulled = false;
  scene.add(lights, beams.mesh);

  let now = { e: 0, scale: 1, middles: [new Vector3(), new Vector3()] };
  /** How far the twins are apart in shape. */
  function set(to: number) {
    const middles = [to, -to].map((x) => new Vector3(...stand(middle(x))));
    let far = 0;
    for (let n = 0; n < parts.length; n += 7)
      far = Math.max(far, new Vector3(...stand(twin(parts[n], to))).distanceTo(middles[0]));
    now = { e: to, scale: LARGE / far, middles };
    e.value = to;
    scale.value = now.scale;
    one.value.copy(middles[0]);
    other.value.copy(middles[1]);
    const all = curvature(parts, to);
    // By rank: as many points bend less as bend more than one of the middle colour.
    const sorted = Float32Array.from(all).sort();
    all.forEach((x, n) => {
      let [low, high] = [0, sorted.length];
      while (low < high) {
        const half = (low + high) >> 1;
        if (sorted[half] < x) low = half + 1;
        else high = half;
      }
      bends.setX(n, low / sorted.length);
    });
    bends.needsUpdate = true;
  }

  /** The point of the net nearest to shares of both ways round, on a twin: where it is in the picture. */
  function spot(u: number, v: number, which: 0 | 1): Vector3 {
    const at = (x: number, count: number) => {
      const y = (((x % 1) + 1) % 1) * count;
      return [Math.floor(y), y % 1];
    };
    const [[i, s], [j, t]] = [at(u, ROUND), at(v, LONG)];
    const corner = (di: number, dj: number): Triple => {
      const p: Parts = parts[(j + dj) * (ROUND + 1) + i + di];
      return stand(twin(p, which ? -now.e : now.e));
    };
    const [a, b, c, d] = [corner(0, 0), corner(1, 0), corner(0, 1), corner(1, 1)].map(
      (p) => new Vector3(...p),
    );
    return a
      .lerp(b, s)
      .lerp(c.lerp(d, s), t)
      .sub(now.middles[which])
      .multiplyScalar(now.scale)
      .add(new Vector3(which ? ASIDE : -ASIDE, 0, 0));
  }

  /** Puts the lights at a time on their way, and tells how far apart they are on each twin. */
  function light(time: number): [number, number] {
    const spots = [
      [time * 0.9 + 0.1, time * 0.25],
      [time * 0.9 + 0.55, time * 0.25 + 0.31],
    ];
    const place = new Matrix4();
    return ([0, 1] as const).map((which) => {
      const [a, b] = spots.map(([u, v]) => spot(u, v, which));
      [a, b].forEach((p, i) =>
        lights.setMatrixAt(2 * which + i, place.makeTranslation(p.x, p.y, p.z)),
      );
      beams.set(which, [a.toArray(), b.toArray()]);
      lights.instanceMatrix.needsUpdate = true;
      return a.distanceTo(b) / now.scale;
    }) as [number, number];
  }
  return { scene, set, light };
}
