/** Pictures that are computed per pixel. */
import { texture, uv } from 'three/tsl';
import {
  CustomBlending,
  HalfFloatType,
  NodeMaterial,
  OneMinusSrcAlphaFactor,
  QuadMesh,
  RenderTarget,
  SrcAlphaFactor,
  type Vector2,
} from 'three/webgpu';
import { develop, Easel, renderer } from './easel';
import type { Vec4 } from './nodes';

export interface Picture {
  /** Linear light, and in the last component the uniform `weight`. */
  colour: Vec4;
  uniforms: {
    size: { value: Vector2 };
    jitter: { value: Vector2 };
    weight: { value: number };
  };
  /** How many samples a pixel gets at rest, where 32 are not enough. */
  samples?: number;
  /** Moves the picture on by some seconds; false once it is at rest. */
  advance(seconds: number): boolean;
}

export async function stage(host: HTMLElement, picture: Picture): Promise<Easel> {
  const made = await renderer();
  made.autoClear = false;
  const target = new RenderTarget(1, 1, { type: HalfFloatType, depthBuffer: false });
  const light = new NodeMaterial();
  light.fragmentNode = picture.colour;
  // Each sample is mixed into those before it by its weight.
  light.transparent = true;
  light.blending = CustomBlending;
  light.blendSrc = SrcAlphaFactor;
  light.blendDst = OneMinusSrcAlphaFactor;
  const film = new NodeMaterial();
  film.fragmentNode = develop(texture(target.texture, uv()).rgb);
  const [trace, show] = [new QuadMesh(light), new QuadMesh(film)];

  return new Easel(host, made, {
    samples: picture.samples ?? 32,
    advance: picture.advance,
    paint(width, height, n) {
      const { size, jitter, weight } = picture.uniforms;
      target.setSize(width, height);
      size.value.set(width, height);
      // The first sample is at the middle, the rest are spread evenly over the pixel.
      const spread = (step: number) => ((n * step) % 1) - (n ? 0.5 : 0);
      jitter.value.set(spread(0.7548776662), spread(0.5698402909));
      weight.value = 1 / (n + 1);
      made.setRenderTarget(target);
      trace.render(made);
      made.setRenderTarget(null);
      show.render(made);
    },
    dispose: () => target.dispose(),
  });
}
