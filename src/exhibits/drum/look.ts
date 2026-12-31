/** The skin of the drum: the octagon and its copies in the disc, risen and sunk by the wave, with sand where it rests. */
import {
  abs,
  atan,
  attribute,
  cos,
  dot,
  fwidth,
  length,
  mix,
  mx_noise_float,
  normalize,
  positionGeometry,
  sin,
  smoothstep,
  transformNormalToView,
  varying,
  vec2,
  vec3,
} from 'three/tsl';
import {
  BufferAttribute,
  BufferGeometry,
  DoubleSide,
  DynamicDrawUsage,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  MeshBasicNodeMaterial,
  MeshPhysicalNodeMaterial,
  type Node,
  Scene,
  TorusGeometry,
} from 'three/webgpu';
import type { Float, Vec3, Vec4 } from '../../engines/nodes';
import { copies } from './copies';
import { type Mesh as Skin, octagon, pairings } from './surface';

type Vec2 = Node<'vec2'>;
/** Of the disc in the picture, and of the waves in the lengths of the hyperbolic plane. */
export const RADIUS = 1.5;
const HEIGHT = 0.3;

const times = (a: Vec2, b: Vec2) =>
  vec2(a.x.mul(b.x).sub(a.y.mul(b.y)), a.x.mul(b.y).add(a.y.mul(b.x)));
const bar = (a: Vec2) => vec2(a.x, a.y.negate());

function lacquer(): MeshPhysicalNodeMaterial {
  const material = new MeshPhysicalNodeMaterial({
    side: DoubleSide,
    roughness: 0.3,
    metalness: 0.45,
    clearcoat: 1,
  });
  material.clearcoatRoughness = 0.4;
  const map = attribute<'vec4'>('map') as unknown as Vec4;
  /** The height, its slope in the lengths of the hyperbolic plane, and whether the point is on a seam. */
  const wave = attribute<'vec4'>('wave') as unknown as Vec4;
  const [a, b] = [map.xy, map.zw] as unknown as [Vec2, Vec2];
  const z = positionGeometry.xy as unknown as Vec2;
  const low = times(bar(b), z).add(bar(a)).toVar();
  const size = dot(low, low).toVar();
  const place = times(times(a, z).add(b), bar(low)).div(size).toVar();
  const small = dot(place, place).oneMinus().div(2).toVar();
  material.positionNode = vec3(place.x, wave.x.mul(HEIGHT).mul(small), place.y.negate());
  // The map turns by minus twice the angle of its denominator.
  const turn = atan(low.y, low.x).mul(-2);
  const [c, s] = [cos(turn), sin(turn)];
  const slope = times(vec2(c, s), wave.yz as unknown as Vec2).mul(HEIGHT);
  material.normalNode = normalize(
    varying(transformNormalToView(vec3(slope.x.negate(), 1, slope.y))) as unknown as Vec3,
  );

  const h = varying(wave.x) as unknown as Float;
  const seam = varying(wave.w) as unknown as Float;
  const steep = length(varying(wave.yz) as unknown as Vec2);
  const up = smoothstep(0, 1.7, h);
  const down = smoothstep(0, 1.7, h.negate());
  const rest = vec3(0.035, 0.04, 0.07);
  material.colorNode = mix(mix(rest, vec3(0.95, 0.42, 0.08), up), vec3(0.05, 0.24, 0.85), down);
  // Sand gathers on the lines that do not swing.
  const own = varying(z) as unknown as Vec2;
  const grain = mx_noise_float(vec3(own.mul(190), 0))
    .mul(0.5)
    .add(0.5);
  const line = smoothstep(0.05, 0.012, abs(h).div(steep.add(0.12)));
  const sand = line.mul(smoothstep(0.25, 0.6, grain)).mul(smoothstep(0.02, 0.1, steep));
  const edge = smoothstep(fwidth(seam).mul(1.6).min(0.5).oneMinus(), 1, seam);
  material.emissiveNode = vec3(1, 0.93, 0.8)
    .mul(sand.mul(0.55))
    .add(vec3(0.9, 0.3, 0.05).mul(up.mul(up)).mul(0.35))
    .add(vec3(0.03, 0.18, 0.9).mul(down.mul(down)).mul(0.35))
    .add(vec3(0.25, 0.45, 0.9).mul(edge.mul(0.12)));
  return material;
}

export function look() {
  const scene = new Scene();
  const drum = new Mesh(new BufferGeometry(), lacquer());
  drum.frustumCulled = false;
  const rim = new MeshBasicNodeMaterial();
  rim.colorNode = vec3(0.3, 0.6, 1.2);
  scene.add(drum, new Mesh(new TorusGeometry(1, 0.003, 8, 256).rotateX(Math.PI / 2), rim));
  scene.scale.setScalar(RADIUS);

  let wave = new BufferAttribute(new Float32Array(4), 4);
  let skin: Skin | undefined;
  let rims: Float32Array;

  /** Puts up a surface, given how far out the even corners of its octagon lie. */
  function build(far: number, next: Skin) {
    skin = next;
    const { points, triangles } = skin;
    const geometry = new InstancedBufferGeometry();
    geometry.setAttribute(
      'position',
      new BufferAttribute(new Float32Array(points.flatMap(([x, y]) => [x, y, 0])), 3),
    );
    geometry.setIndex(triangles.flat());
    wave = new BufferAttribute(new Float32Array(4 * points.length), 4);
    wave.setUsage(DynamicDrawUsage);
    geometry.setAttribute('wave', wave);
    // The arms of a star reach far: copies are seen whose middles lie close to the rim.
    const all = copies(pairings(octagon(far)), 1 - 0.044 * (1 - far));
    geometry.setAttribute('map', new InstancedBufferAttribute(new Float32Array(all.flat(2)), 4));
    geometry.instanceCount = all.length;
    drum.geometry.dispose();
    drum.geometry = geometry;
    // On the seam are the points on sides that belong to one triangle only.
    const sides = new Map<string, [number, number]>();
    for (const [a, b, c] of triangles)
      for (const side of [
        [a, b],
        [b, c],
        [c, a],
      ] as [number, number][]) {
        const key = [...side].sort((x, y) => x - y).join();
        if (!sides.delete(key)) sides.set(key, side);
      }
    rims = new Float32Array(points.length);
    for (const side of sides.values()) for (const p of side) rims[p] = 1;
  }

  /** The heights over the points of the closed surface. */
  function show(heights: Float64Array) {
    if (!skin) return;
    const { points, triangles, own } = skin;
    // The slope at a point is the mean of those of the triangles round it, gathered over all copies of the point.
    const slopes = new Float64Array(3 * points.length);
    for (const [a, b, c] of triangles) {
      const [p, q, r] = [points[a], points[b], points[c]];
      const [u, v] = [heights[own[b]] - heights[own[a]], heights[own[c]] - heights[own[a]]];
      const [x1, y1, x2, y2] = [q[0] - p[0], q[1] - p[1], r[0] - p[0], r[1] - p[1]];
      const area = x1 * y2 - x2 * y1;
      const [gx, gy] = [u * y2 - v * y1, v * x1 - u * x2];
      for (const i of [a, b, c]) {
        slopes[3 * i] += gx;
        slopes[3 * i + 1] += gy;
        slopes[3 * i + 2] += area;
      }
    }
    points.forEach(([x, y], i) => {
      const scale = (1 - x * x - y * y) / 2 / slopes[3 * i + 2];
      wave.setXYZW(i, heights[own[i]], slopes[3 * i] * scale, slopes[3 * i + 1] * scale, rims[i]);
    });
    wave.needsUpdate = true;
  }
  return { scene, build, show };
}
