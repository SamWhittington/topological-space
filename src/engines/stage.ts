/**
 * A canvas for pictures that are computed per pixel. It draws only when something changes. While the
 * picture moves, its resolution follows what the machine manages; at rest it gathers samples until
 * it is smooth, and then the canvas carries the attribute `data-still`.
 */
import { fract, sin, dot, Fn, screenCoordinate, texture, uv, vec3, vec4 } from 'three/tsl';
import {
  CustomBlending,
  HalfFloatType,
  LinearSRGBColorSpace,
  NodeMaterial,
  OneMinusSrcAlphaFactor,
  QuadMesh,
  RenderTarget,
  SrcAlphaFactor,
  Vector2,
  WebGPURenderer,
} from 'three/webgpu';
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

const SAMPLES = 32;
/** A frame that comes later than this (ms) was too costly; one within it leaves room. */
const LATE = 20;
const LEAST = 0.2;

/** Darker towards the edges, the filmic curve of Narkowicz, then a grain below what the eye sees, against bands. */
const develop = (picture: RenderTarget) =>
  Fn(() => {
    const edge = uv().sub(0.5).length();
    const x = texture(picture.texture, uv()).rgb.mul(edge.mul(edge).mul(-0.9).add(1.08));
    const curve = x
      .mul(x.mul(2.51).add(0.03))
      .div(x.mul(x.mul(2.43).add(0.59)).add(0.14))
      .clamp(0, 1);
    const grain = fract(sin(dot(screenCoordinate.xy, vec3(12.9898, 78.233, 0).xy)).mul(43758.5453));
    return vec4(curve.pow(1 / 2.2).add(grain.sub(0.5).div(255)), 1);
  })();

export class Stage {
  private readonly target = new RenderTarget(1, 1, { type: HalfFloatType, depthBuffer: false });
  private readonly trace: QuadMesh;
  private readonly show: QuadMesh;
  private readonly observer = new ResizeObserver(() => this.wake());
  private request = 0;
  private last = 0;
  private samples = 0;
  private scale = 0.6;
  private pressure = 0;
  /** Pictures handed to the graphics card that it has not finished, and how long (ms) the last one took. */
  private waiting = 0;
  private cost = 0;

  static async create(host: HTMLElement, picture: Picture): Promise<Stage> {
    const renderer = new WebGPURenderer({ antialias: false });
    // `develop` makes the colours of the screen itself.
    renderer.outputColorSpace = LinearSRGBColorSpace;
    await renderer.init();
    return new Stage(host, picture, renderer);
  }

  private constructor(
    private readonly host: HTMLElement,
    private readonly picture: Picture,
    private readonly renderer: WebGPURenderer,
  ) {
    renderer.autoClear = false;
    const light = new NodeMaterial();
    light.fragmentNode = picture.colour;
    // Each sample is mixed into those before it by its weight.
    light.transparent = true;
    light.blending = CustomBlending;
    light.blendSrc = SrcAlphaFactor;
    light.blendDst = OneMinusSrcAlphaFactor;
    this.trace = new QuadMesh(light);
    const film = new NodeMaterial();
    film.fragmentNode = develop(this.target);
    this.show = new QuadMesh(film);
    host.append(renderer.domElement);
    this.observer.observe(host);
  }

  get canvas(): HTMLCanvasElement {
    return this.renderer.domElement;
  }

  /** Something has changed. */
  wake = (): void => {
    this.samples = 0;
    this.canvas.removeAttribute('data-still');
    this.request ||= requestAnimationFrame(this.frame);
  };

  dispose(): void {
    cancelAnimationFrame(this.request);
    this.observer.disconnect();
    this.canvas.remove();
    this.target.dispose();
    this.renderer.dispose();
  }

  private frame = (now: number): void => {
    // The browser offers frames whether or not the card keeps up; more pictures would only come later.
    if (this.waiting > 1) {
      this.request = requestAnimationFrame(this.frame);
      return;
    }
    const elapsed = this.last ? now - this.last : 0;
    this.last = now;
    const moving = this.picture.advance(Math.min(elapsed, 100) / 1000);
    if (moving) {
      this.samples = 0;
      this.adapt(Math.max(elapsed, this.cost));
    }
    this.draw(moving ? this.scale : 1);
    this.time();
    // Where a sample takes long, by software, one has to do.
    const refines = this.samples < (this.picture.samples ?? SAMPLES) && elapsed < 300;
    this.request = moving || refines ? requestAnimationFrame(this.frame) : 0;
    if (this.request) return;
    this.last = 0;
    this.canvas.toggleAttribute('data-still', true);
  };

  /** Takes the time until the card has drawn, where it can tell. */
  private time(): void {
    const { device } = this.renderer.backend as { device?: GPUDevice };
    if (!device) return;
    const started = performance.now();
    this.waiting++;
    void device.queue.onSubmittedWorkDone().then(() => {
      this.waiting--;
      this.cost = performance.now() - started;
    });
  }

  /** Late frames in a row lower the resolution, and a long run without any raises it. */
  private adapt(elapsed: number): void {
    this.pressure =
      elapsed > LATE ? Math.max(0, this.pressure) + 1 : Math.min(0, this.pressure) - 1;
    if (this.pressure > 3)
      this.scale = Math.max(LEAST, this.scale * (elapsed > 3 * LATE ? 0.5 : 0.8));
    else if (this.pressure < -45) this.scale = Math.min(1, this.scale * 1.15);
    else return;
    this.pressure = 0;
    this.canvas.dataset.scale = this.scale.toFixed(2);
  }

  private draw(scale: number): void {
    const { renderer, target } = this;
    const { clientWidth: width, clientHeight: height } = this.host;
    if (!width || !height) return;
    const ratio = Math.min(devicePixelRatio, 2);
    if (this.canvas.style.width !== `${width}px` || this.canvas.style.height !== `${height}px`) {
      renderer.setPixelRatio(ratio);
      renderer.setSize(width, height);
    }
    const [w, h] = [width, height].map((x) => Math.max(1, Math.round(x * ratio * scale)));
    if (target.width !== w || target.height !== h) {
      target.setSize(w, h);
      this.samples = 0;
    }
    const { size, jitter, weight } = this.picture.uniforms;
    const n = this.samples++;
    size.value.set(w, h);
    // The first sample is at the middle, the rest are spread evenly over the pixel.
    jitter.value.set(
      ((n * 0.7548776662) % 1) - (n ? 0.5 : 0),
      ((n * 0.5698402909) % 1) - (n ? 0.5 : 0),
    );
    weight.value = 1 / (n + 1);
    renderer.setRenderTarget(target);
    this.trace.render(renderer);
    renderer.setRenderTarget(null);
    this.show.render(renderer);
  }
}
