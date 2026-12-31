/** The fibres as tubes in the 3-sphere, projected to space, and a magnet whose spins are the same map. */
import {
  attribute,
  cos,
  normalize,
  positionGeometry,
  sin,
  smoothstep,
  sqrt,
  transformNormalToView,
  uniform,
  vec4,
} from 'three/tsl';
import {
  Color,
  ConeGeometry,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshPhysicalNodeMaterial,
  Quaternion,
  Scene,
  Vector3,
} from 'three/webgpu';
import { grid } from '../../engines/arcs';
import type { Float, Vec4 } from '../../engines/nodes';
import { base, type Fibre, type Point } from './model';

/** The radius of the tubes in the 3-sphere, whose own is 1. */
const RADIUS = 0.021;
/** What is one unit in the projection is this much in the picture. */
const SCALE = 0.5;
const MOST = 240;

/** A colour for each point of the sphere: hue goes round with the longitude, and the poles are pale and dark. */
export function colourOf(latitude: number, longitude: number): Color {
  const wave = (shift: number) => 0.5 + 0.5 * Math.cos(longitude - 2 * Math.PI * shift);
  const [r, g, b] = [wave(0.02), wave(0.36) * 0.82, wave(0.62)];
  const pole = Math.cos(latitude);
  const pale = Math.max(0, pole) ** 2 * 0.55;
  const dark = 1 - 0.6 * Math.max(0, -pole) ** 2;
  return new Color(...[r, g, b].map((c) => (c ** 1.7 * (1 - pale) + pale) * dark));
}

export function look() {
  const scene = new Scene();
  /** The numbers p and q, and how far the 3-sphere is turned. */
  const windings = { p: uniform(1), q: uniform(1) };
  const turn = uniform(0);

  const geometry = new InstancedBufferGeometry();
  geometry.copy(grid(260, 12) as InstancedBufferGeometry);
  const places = new InstancedBufferAttribute(new Float32Array(2 * MOST), 2);
  const colours = new InstancedBufferAttribute(new Float32Array(3 * MOST), 3);
  geometry.setAttribute('place', places);
  geometry.setAttribute('tint', colours);

  const material = new MeshPhysicalNodeMaterial({
    roughness: 0.22,
    metalness: 0.35,
    clearcoat: 1,
    clearcoatRoughness: 0.12,
  });
  {
    const place = attribute<'vec2'>('place', 'vec2');
    const [a, b] = [cos(place.x.mul(0.5)), sin(place.x.mul(0.5))].map((x) =>
      (x as unknown as Float).toVar(),
    );
    const { p, q } = windings;
    const t = (positionGeometry.x as unknown as Float).mul(2 * Math.PI);
    const [u, v] = [t.mul(p), t.mul(q).add(place.y.div(p))].map((x) => x.toVar());
    // The point, the way round either angle, and across the torus on which the fibre lies.
    const [round, over] = [
      vec4(sin(u).negate(), cos(u), 0, 0),
      vec4(0, 0, sin(v).negate(), cos(v)),
    ];
    const middle = vec4(a.mul(cos(u)), a.mul(sin(u)), b.mul(cos(v)), b.mul(sin(v)));
    const out = vec4(b.negate().mul(cos(u)), b.negate().mul(sin(u)), a.mul(cos(v)), a.mul(sin(v)));
    const [pa, qb] = [p.mul(a), q.mul(b)];
    const side = round
      .mul(qb)
      .sub(over.mul(pa))
      .div(sqrt(pa.mul(pa).add(qb.mul(qb))));
    const angle = positionGeometry.y as unknown as Float;
    const across = out
      .mul(cos(angle))
      .add(side.mul(sin(angle)))
      .toVar();
    const spin = (x: Vec4) =>
      vec4(
        x.x,
        x.y.mul(cos(turn)).sub(x.w.mul(sin(turn))),
        x.z,
        x.y.mul(sin(turn)).add(x.w.mul(cos(turn))),
      ).toVar();
    // Tubes on their way through infinity grow thin, or they would hide all else.
    const radius = smoothstep(0.012, 0.16, spin(middle).w.oneMinus()).mul(RADIUS).toVar();
    const at = spin(middle.mul(cos(radius)).add(across.mul(sin(radius))));
    const normal = spin(across.mul(cos(radius)).sub(middle.mul(sin(radius))));
    const shrink = at.w.oneMinus().max(0.004);
    const seen = at.xyz.div(shrink).toVar();
    material.positionNode = seen.mul(SCALE);
    material.normalNode = transformNormalToView(normalize(normal.xyz.add(seen.mul(normal.w))));
    const tint = attribute<'vec3'>('tint', 'vec3');
    material.colorNode = tint;
    material.emissiveNode = tint.mul(0.1);
  }
  const fibres = new Mesh(geometry, material);
  fibres.frustumCulled = false;
  scene.add(fibres);

  const magnet = spins();
  magnet.visible = false;
  magnet.scale.setScalar(SCALE);
  scene.add(magnet);

  function show(list: Fibre[]) {
    list.slice(0, MOST).forEach((f, i) => {
      places.setXY(i, f.latitude, f.longitude);
      const { r, g, b } = colourOf(f.latitude, f.longitude);
      colours.setXYZ(i, r, g, b);
    });
    places.needsUpdate = colours.needsUpdate = true;
    geometry.instanceCount = Math.min(MOST, list.length);
  }
  return { scene, windings, turn, show, fibres, magnet };
}

/** Little arrows in two planes: in a magnet each spin points where Hopf's map says. */
function spins(): InstancedMesh {
  const at: Vector3[] = [];
  const step = 0.17;
  for (let x = -14; x <= 14; x++)
    for (let y = -14; y <= 14; y++) {
      const [u, v] = [x * step, y * step];
      if (Math.hypot(u, v) > 2.4) continue;
      at.push(new Vector3(u, v, 0), new Vector3(0, u, v));
    }
  const cone = new ConeGeometry(0.036, 0.13, 12);
  const mesh = new InstancedMesh(
    cone,
    new MeshPhysicalNodeMaterial({ roughness: 0.35, metalness: 0.2 }),
    at.length,
  );
  const up = new Vector3(0, 1, 0);
  at.forEach((p, i) => {
    // Back from the projection to the 3-sphere, and on to the sphere.
    const square = p.lengthSq();
    const point = [2 * p.x, 2 * p.y, 2 * p.z, square - 1].map((c) => c / (square + 1)) as Point;
    const [x, y, z] = base(point);
    const turned = new Quaternion().setFromUnitVectors(up, new Vector3(x, y, z));
    mesh.setMatrixAt(i, new Matrix4().compose(p, turned, new Vector3(1, 1, 1)));
    mesh.setColorAt(i, colourOf(Math.acos(Math.max(-1, Math.min(1, z))), Math.atan2(y, x)));
  });
  return mesh;
}
