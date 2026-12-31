/**
 * Tubes round arcs of geodesics on the 3-sphere, in flat space or in hyperbolic space, as they look in
 * the projection that keeps angles: x / (1 + w). They are exact tubes of the space itself. In flat space
 * the projection halves lengths.
 */
import {
  attribute,
  cos,
  cosh,
  normalize,
  positionGeometry,
  sin,
  sinh,
  transformNormalToView,
  vec4,
} from 'three/tsl';
import {
  BufferGeometry,
  Float32BufferAttribute,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  type MeshStandardNodeMaterial,
} from 'three/webgpu';
import type { Arc } from '../maths/arc';
import type { Curvature } from '../maths/geometry';
import type { Float, Vec3, Vec4 } from './nodes';

/** A grid of points (s, turn) with s from 0 to 1 along the tube, and turn from 0 to 2 pi round it. */
export function grid(steps: number, sides: number): BufferGeometry {
  const [points, index]: number[][] = [[], []];
  for (let i = 0; i <= steps; i++)
    for (let j = 0; j <= sides; j++) {
      points.push(i / steps, (2 * Math.PI * j) / sides, 0);
      if (i === steps || j === sides) continue;
      const a = i * (sides + 1) + j;
      const b = a + sides + 1;
      index.push(a, a + 1, b, b, a + 1, b + 1);
    }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(points, 3));
  geometry.setIndex(index);
  return geometry;
}

export interface ArcNodes {
  /** From 0 to 1 along the arc. */
  s: Float;
  /** The point of the middle line, in four dimensions. */
  middle: Vec4;
}

/** The arcs as one mesh, whose material is given its shape here. */
export function arcs(
  k: Curvature,
  list: Arc[],
  radius: Float,
  material: MeshStandardNodeMaterial,
  { steps = 16, sides = 8 } = {},
): Mesh & { nodes: ArcNodes } {
  const geometry = new InstancedBufferGeometry();
  geometry.copy(grid(steps, sides) as InstancedBufferGeometry);
  geometry.instanceCount = list.length;
  const store = (name: string, value: (arc: Arc) => readonly number[]) => {
    const size = value(list[0]).length;
    geometry.setAttribute(
      name,
      new InstancedBufferAttribute(new Float32Array(list.flatMap((arc) => [...value(arc)])), size),
    );
  };
  store('start', (arc) => arc.from);
  store('aim', (arc) => arc.along);
  store('left', (arc) => arc.across[0]);
  store('right', (arc) => arc.across[1]);
  store('span', (arc) => [arc.length]);
  const four = (name: string) => attribute<'vec4'>(name, 'vec4') as unknown as Vec4;

  const s = positionGeometry.x as unknown as Float;
  const turn = positionGeometry.y as unknown as Float;
  const [c, z] = k > 0 ? [cos, sin] : [cosh, sinh];
  const t = s.mul(attribute<'float'>('span', 'float') as unknown as Float).toVar();
  const middle = (
    k
      ? four('start')
          .mul(c(t))
          .add(four('aim').mul(z(t)))
      : four('start').add(four('aim').mul(t))
  ).toVar();
  const out = four('left')
    .mul(cos(turn))
    .add(four('right').mul(sin(turn)))
    .toVar();
  const point = (
    k ? middle.mul(c(radius)).add(out.mul(z(radius))) : middle.add(out.mul(radius))
  ).toVar();
  // The direction outwards in four dimensions, and what the projection makes of it.
  const normal = (k ? out.mul(c(radius)).sub(middle.mul(z(radius)).mul(k)) : vec4(out)).toVar();
  const shrink = point.w.add(1).toVar();
  const seen: Vec3 = point.xyz.div(shrink);
  material.positionNode = seen;
  material.normalNode = transformNormalToView(normalize(normal.xyz.sub(seen.mul(normal.w))));
  const mesh = Object.assign(new Mesh(geometry, material), { nodes: { s, middle } });
  mesh.frustumCulled = false;
  return mesh;
}
