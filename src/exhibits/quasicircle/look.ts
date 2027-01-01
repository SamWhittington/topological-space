/** The ball is hyperbolic space. On its surface runs the limit set as a thread of light; inside hangs the sheet. */
import {
  abs,
  attribute,
  cameraPosition,
  cos,
  cross,
  dot,
  fwidth,
  min,
  mix,
  normalize,
  normalWorld,
  positionGeometry,
  positionView,
  positionWorld,
  sin,
  smoothstep,
  sqrt,
  step,
  transformNormalToView,
  varying,
  vec3,
} from 'three/tsl';
import {
  AdditiveBlending,
  BufferGeometry,
  DoubleSide,
  DynamicDrawUsage,
  Float32BufferAttribute,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  MeshBasicNodeMaterial,
  MeshPhysicalNodeMaterial,
  Scene,
  SphereGeometry,
} from 'three/webgpu';
import { grid } from '../../engines/arcs';
import { type Float, type Vec3, type Vec4, rimOf } from '../../engines/nodes';
import type { Limit } from './model';

const THREAD = 0.0042;
const MOST = { points: 50000, triangles: 1000 };
const four = (name: string) => attribute<'vec4'>(name) as unknown as Vec4;

/** A triangle of points with the sums one. */
function triangle(n: number): BufferGeometry {
  const [points, index]: number[][] = [[], []];
  const row = (i: number) => (i * (2 * n + 3 - i)) / 2;
  // Finer towards the corners, where the triangles run out to the edge of the ball.
  const soft = (x: number) => x * x * (3 - 2 * x);
  for (let i = 0; i <= n; i++)
    for (let j = 0; j <= n - i; j++) {
      const w = [i / n, j / n, 1 - (i + j) / n].map(soft);
      const sum = w[0] + w[1] + w[2];
      points.push(...w.map((x) => x / sum));
      if (i + j < n) index.push(row(i) + j, row(i + 1) + j, row(i) + j + 1);
      if (i + j < n - 1) index.push(row(i + 1) + j, row(i + 1) + j + 1, row(i) + j + 1);
    }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(points, 3));
  geometry.setIndex(index);
  return geometry;
}

/** A mesh of many copies, each with some vectors of its own that change from picture to picture. */
function copies(
  shape: BufferGeometry,
  material: MeshPhysicalNodeMaterial,
  most: number,
  names: string[],
) {
  const geometry = new InstancedBufferGeometry().copy(shape as InstancedBufferGeometry);
  const lists = names.map((name) => {
    const list = new InstancedBufferAttribute(new Float32Array(4 * most), 4);
    list.setUsage(DynamicDrawUsage);
    geometry.setAttribute(name, list);
    return list;
  });
  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false;
  const count = (n: number) => {
    geometry.instanceCount = Math.min(n, most);
    for (const list of lists) list.needsUpdate = true;
  };
  return { mesh, lists, count };
}

export function look() {
  const scene = new Scene();

  const light = new MeshPhysicalNodeMaterial({ roughness: 0.5 });
  {
    const [start, finish] = [four('start'), four('finish')];
    const turn = positionGeometry.y as unknown as Float;
    const middle = mix(start.xyz, finish.xyz, positionGeometry.x).toVar();
    const along = finish.xyz.sub(start.xyz).add(vec3(1e-6, 0, 0));
    const up = normalize(middle);
    const across = normalize(cross(along, up));
    light.positionNode = middle.add(
      across
        .mul(cos(turn))
        .add(up.mul(sin(turn)))
        .mul(THREAD),
    );
    const place = varying(start.w).mul(2 * Math.PI) as unknown as Float;
    const wave = (shift: number) => cos(place.add(shift)).mul(0.5).add(0.5);
    light.colorNode = vec3(0);
    light.emissiveNode = mix(vec3(1.5, 0.72, 0.2), vec3(1.4, 0.95, 0.65), wave(0)).add(
      vec3(0.05, 0.1, 0.35).mul(wave(2.4)),
    );
  }
  const thread = copies(grid(1, 6), light, MOST.points, ['start', 'finish']);

  const paper = new MeshPhysicalNodeMaterial({
    side: DoubleSide,
    roughness: 0.42,
    clearcoat: 0.5,
    clearcoatRoughness: 0.3,
  });
  {
    const [p, q, r] = [four('one'), four('two'), four('three')];
    const share = positionGeometry;
    // Straight in Klein's ball; in Poincare's, which keeps angles, a piece of a sphere.
    const straight = p.xyz.mul(share.x).add(q.xyz.mul(share.y)).add(r.xyz.mul(share.z)).toVar();
    const place = straight.div(sqrt(dot(straight, straight).oneMinus().max(0)).add(1)).toVar();
    paper.positionNode = place;
    const n = normalize(cross(q.xyz.sub(p.xyz), r.xyz.sub(p.xyz))).toVar();
    const out = place.mul(dot(n, p.xyz)).sub(n);
    const outwards = normalize(varying(transformNormalToView(normalize(out)))) as unknown as Vec3;
    const towards = dot(outwards, normalize(positionView.negate()));
    paper.normalNode = outwards.mul(step(0, towards).mul(2).sub(1));
    const rim = varying(share) as unknown as Vec3;
    const near = min(rim.x, min(rim.y, rim.z)).toVar();
    const fold = smoothstep(2.2, 0.6, near.div(fwidth(near).max(1e-6)));
    const deep = varying(p.w) as unknown as Float;
    const side = mix(vec3(0.05, 0.16, 0.5), vec3(0.62, 0.24, 0.08), step(0, towards));
    const tone = mix(side, side.mul(vec3(0.75, 0.6, 1.25)), sin(deep.mul(1.9)).mul(0.5).add(0.5));
    paper.colorNode = tone;
    const facing = abs(towards).oneMinus();
    paper.emissiveNode = tone
      .mul(facing.mul(facing).mul(0.35).add(0.05))
      .add(vec3(0.7, 0.8, 1).mul(fold.mul(0.3)));
  }
  const sheet = copies(triangle(14), paper, MOST.triangles, ['one', 'two', 'three']);

  const glass = new MeshBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });
  const facing = dot(normalWorld, normalize(cameraPosition.sub(positionWorld))).clamp(0, 1);
  glass.colorNode = vec3(0.16, 0.34, 0.8).mul(rimOf(facing, 3).mul(0.55).add(0.012));
  const ball = new Mesh(new SphereGeometry(0.998, 128, 64), glass);

  // What is level in the model is level here.
  for (const mesh of [thread.mesh, sheet.mesh]) mesh.rotation.x = -Math.PI / 2;
  scene.add(sheet.mesh, thread.mesh, ball);

  function show({ curve, sheet: triangles }: Limit, whole: boolean) {
    const n = Math.min(curve.length, MOST.points);
    for (let i = 0; i < n; i++) {
      const [p, q] = [curve[i], curve[(i + 1) % n]];
      thread.lists[0].setXYZW(i, p[0], p[1], p[2], i / n);
      thread.lists[1].setXYZW(i, q[0], q[1], q[2], 0);
    }
    thread.count(n);
    triangles
      .slice(0, MOST.triangles)
      .forEach(({ corners, depth }, i) =>
        corners.forEach((c, j) => sheet.lists[j].setXYZW(i, c[0], c[1], c[2], depth)),
      );
    sheet.count(whole ? triangles.length : 0);
    sheet.mesh.visible = whole;
  }
  return { scene, show };
}
