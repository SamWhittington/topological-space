/** A round dark floor, and bars that lie on it. On the floor x runs to the right and y away from the eye. */
import { CylinderGeometry, Mesh, MeshPhysicalMaterial } from 'three/webgpu';
import type { Triple } from './swarm';

export type Spot = readonly [x: number, y: number];

export function floor(radius: number, [x, y]: Spot = [0, 0]): Mesh {
  const mesh = new Mesh(
    new CylinderGeometry(radius, radius, 0.05, 160),
    new MeshPhysicalMaterial({ color: 0x0a0f1c, roughness: 0.28, metalness: 0.3, clearcoat: 1 }),
  );
  mesh.position.set(x, -0.03, -y);
  return mesh;
}

/** A bar from one point to another: where its middle is, how large it is, and its turn about the vertical. */
export function bar(
  [a, b]: Spot,
  [c, d]: Spot,
  height: number,
  thick: number,
): [at: Triple, size: Triple, turn: number] {
  return [
    [(a + c) / 2, height, -(b + d) / 2],
    [Math.hypot(c - a, d - b), thick, thick],
    Math.atan2(d - b, c - a),
  ];
}
