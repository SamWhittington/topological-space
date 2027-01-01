/** Many small things of one shape, each with its own place, size and light, which glide to where they are put. */
import { attribute } from 'three/tsl';
import {
  type BufferGeometry,
  DynamicDrawUsage,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  MeshPhysicalNodeMaterial,
  Vector3,
} from 'three/webgpu';
import type { Vec4 } from './nodes';

export type Triple = readonly [number, number, number];
/** Of an instance: place, size along each axis, turn about the vertical, colour, and how brightly it shines by itself. */
const WIDTH = 11;
const SPEED = 9;

export function swarm(geometry: BufferGeometry, most: number, calm: boolean) {
  const shade = new InstancedBufferAttribute(new Float32Array(4 * most), 4);
  shade.setUsage(DynamicDrawUsage);
  const own = geometry.clone();
  own.setAttribute('shade', shade);
  const light = attribute<'vec4'>('shade') as unknown as Vec4;
  const material = new MeshPhysicalNodeMaterial({ roughness: 0.3, metalness: 0.15, clearcoat: 1 });
  material.colorNode = light.xyz.mul(light.xyz).mul(0.5);
  material.emissiveNode = light.xyz.mul(light.w);
  const mesh = new InstancedMesh(own, material, most);
  mesh.instanceMatrix.setUsage(DynamicDrawUsage);
  mesh.frustumCulled = false;
  const [now, goal] = [0, 1].map(() => new Float32Array(WIDTH * most));
  let [count, moving] = [0, false];
  const [place, size] = [new Matrix4(), new Vector3()];

  /** Where the thing number i is to go. One that was not there grows where it stands. */
  function put(i: number, at: Triple, size: Triple, colour: Triple, glow: number, turn = 0) {
    goal.set([...at, ...size, turn, ...colour, glow], WIDTH * i);
    if (i >= count) now.set([...at, 0, 0, 0, turn, ...colour, glow], WIDTH * i);
    moving = true;
  }
  /** Ends a round of `put`: so many are left. */
  function keep(n: number) {
    count = n;
    moving = true;
  }
  /** Moves all on by some seconds; false once they are at rest. */
  function advance(seconds: number): boolean {
    if (!moving) return false;
    const share = calm ? 1 : 1 - Math.exp(-SPEED * seconds);
    let far = 0;
    for (let i = 0; i < WIDTH * count; i++) {
      const gap = goal[i] - now[i];
      far = Math.max(far, Math.abs(gap));
      now[i] += share * gap;
    }
    moving = far > 1e-3;
    const from = moving ? now : goal;
    if (!moving) now.set(goal);
    for (let i = 0; i < count; i++) {
      const [x, y, z, a, b, c, turn, ...rest] = from.subarray(WIDTH * i, WIDTH * (i + 1));
      place
        .makeRotationY(turn)
        .scale(size.set(a || 1e-6, b || 1e-6, c || 1e-6))
        .setPosition(x, y, z);
      mesh.setMatrixAt(i, place);
      shade.set(rest, 4 * i);
    }
    mesh.count = count;
    mesh.instanceMatrix.needsUpdate = true;
    shade.needsUpdate = true;
    return moving;
  }
  return { mesh, put, keep, advance };
}
