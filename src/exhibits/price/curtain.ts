/** A curtain round the back of the floor: the longer the shadow in a direction, the higher it hangs there. */
import {
  abs,
  attribute,
  exp,
  float,
  fract,
  fwidth,
  smoothstep,
  uniform,
  varying,
  vec3,
} from 'three/tsl';
import {
  AdditiveBlending,
  BufferGeometry,
  DoubleSide,
  Float32BufferAttribute,
  Mesh,
  MeshBasicNodeMaterial,
} from 'three/webgpu';
import type { Float } from '../../engines/nodes';

const STEPS = 240;

export function curtain(radius: number) {
  const geometry = new BufferGeometry();
  const place = new Float32BufferAttribute(new Float32Array(6 * (STEPS + 1)), 3);
  const own = new Float32BufferAttribute(new Float32Array(4 * (STEPS + 1)), 2);
  const index: number[] = [];
  for (let i = 0; i <= STEPS; i++) {
    for (const top of [0, 1]) own.setXY(2 * i + top, i / STEPS, top);
    if (i < STEPS) index.push(2 * i, 2 * i + 2, 2 * i + 1, 2 * i + 1, 2 * i + 2, 2 * i + 3);
  }
  geometry.setAttribute('position', place);
  geometry.setAttribute('own', own);
  geometry.setIndex(index);

  /** The direction that is looked at, as a share of the half turn. */
  const now = uniform(0);
  const material = new MeshBasicNodeMaterial({
    side: DoubleSide,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });
  const at = attribute<'vec2'>('own');
  const u = varying(at.x) as unknown as Float;
  const v = (varying(at.y) as unknown as Float).clamp(0, 1);
  const folds = abs(fract(u.mul(36)).sub(0.5))
    .sub(0.5)
    .abs();
  const fold = smoothstep(fwidth(u).mul(36 * 1.6), 0, folds);
  const hem = smoothstep(fwidth(v).mul(3.5), 0, v.oneMinus());
  const near = exp(abs(u.sub(now)).mul(-22));
  material.colorNode = vec3(0.1, 0.34, 0.95)
    .mul(v.mul(v).mul(0.16).add(0.035).add(fold.mul(0.13)).add(near.mul(0.3)))
    .add(vec3(0.5, 0.78, 1).mul(hem.mul(1.5)));
  material.opacityNode = float(1);
  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false;

  /** With the height over each direction, from 0 to half a turn. */
  function hang(height: (angle: number) => number, turn: number) {
    for (let i = 0; i <= STEPS; i++) {
      const angle = (Math.PI * i) / STEPS;
      const [x, z] = [radius * Math.cos(angle), -radius * Math.sin(angle)];
      place.setXYZ(2 * i, x, 0, z);
      place.setXYZ(2 * i + 1, x, height(angle), z);
    }
    place.needsUpdate = true;
    now.value = turn / Math.PI;
  }
  return { mesh, hang };
}
