/** Runs shader code on the graphics card for each of n numbers, and reads the results back. */
import { Fn, int, screenCoordinate, vec4 } from 'three/tsl';
import { FloatType, NodeMaterial, QuadMesh, RenderTarget, WebGPURenderer } from 'three/webgpu';
import type { Int, Vec4 } from '../../src/engines/nodes';

export async function evaluate(
  n: number,
  forceWebGL: boolean,
  f: (i: Int) => Vec4,
): Promise<number[][]> {
  const renderer = new WebGPURenderer({ forceWebGL });
  await renderer.init();
  // On a machine with a graphics card a silent fall back to WebGL 2 would test nothing new.
  const isWebGPU = 'isWebGPUBackend' in renderer.backend;
  if (!forceWebGL && (await navigator.gpu?.requestAdapter()) && !isWebGPU)
    throw new Error('WebGPU is here but was not used');
  const material = new NodeMaterial();
  material.fragmentNode = Fn(([x]: [Vec4]) => f(int(x.x))).setLayout({
    name: 'evaluated',
    type: 'vec4',
    inputs: [{ name: 'x', type: 'vec4' }],
  })(vec4(screenCoordinate.x, 0, 0, 0));
  const target = new RenderTarget(n, 1, { type: FloatType, depthBuffer: false });
  renderer.setRenderTarget(target);
  new QuadMesh(material).render(renderer);
  const flat = await renderer.readRenderTargetPixelsAsync(target, 0, 0, n, 1);
  renderer.setRenderTarget(null);
  target.dispose();
  renderer.dispose();
  return Array.from({ length: n }, (_, i) =>
    Array.from(flat.slice(4 * i, 4 * i + 4) as Float32Array),
  );
}
