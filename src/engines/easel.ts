/**
 * A canvas on which something is painted, only when something changes. While the picture moves, its
 * resolution follows what the machine manages; at rest it gathers samples until it is smooth, and then
 * the canvas carries the attribute `data-still`.
 */
import { dot, fract, screenCoordinate, sin, uv, vec2, vec4 } from 'three/tsl';
import { LinearSRGBColorSpace, WebGPURenderer } from 'three/webgpu';
import type { Vec3, Vec4 } from './nodes';

export interface Painter {
  /** How many samples a pixel gets at rest. */
  samples: number;
  /** Moves the picture on by some seconds; false once it is at rest. */
  advance(seconds: number): boolean;
  /** Paints a sample of the picture, of so many device pixels, on a canvas that is `scale` times as large. */
  paint(width: number, height: number, sample: number, scale: number): void;
  dispose(): void;
}

/** A frame that comes later than this (ms) was too costly; one within it leaves room. */
const LATE = 20;
const LEAST = 0.2;

/** Darker towards the edges, the filmic curve of Narkowicz, then a grain below what the eye sees, against bands. */
export function develop(light: Vec3): Vec4 {
  const edge = uv().sub(0.5).length();
  const x = light.mul(edge.mul(edge).mul(-0.9).add(1.08)).toVar();
  const curve = x
    .mul(x.mul(2.51).add(0.03))
    .div(x.mul(x.mul(2.43).add(0.59)).add(0.14))
    .clamp(0, 1);
  const grain = fract(sin(dot(screenCoordinate.xy, vec2(12.9898, 78.233))).mul(43758.5453));
  return vec4(curve.pow(1 / 2.2).add(grain.sub(0.5).div(255)), 1);
}

/** A renderer that leaves the making of the colours to `develop`. */
export async function renderer(): Promise<WebGPURenderer> {
  const made = new WebGPURenderer({ antialias: false });
  made.outputColorSpace = LinearSRGBColorSpace;
  await made.init();
  return made;
}

export class Easel {
  private readonly observer = new ResizeObserver(() => this.wake());
  private request = 0;
  private last = 0;
  private sample = 0;
  private size = '';
  private scale = 0.6;
  private pressure = 0;
  /** Pictures handed to the graphics card that it has not finished, and how long (ms) the last one took. */
  private waiting = 0;
  private cost = 0;

  constructor(
    private readonly host: HTMLElement,
    private readonly renderer: WebGPURenderer,
    private readonly painter: Painter,
  ) {
    host.append(renderer.domElement);
    this.observer.observe(host);
  }

  private get canvas(): HTMLCanvasElement {
    return this.renderer.domElement;
  }

  /** Something has changed. */
  wake = (): void => {
    this.sample = 0;
    this.canvas.removeAttribute('data-still');
    this.request ||= requestAnimationFrame(this.frame);
  };

  dispose(): void {
    cancelAnimationFrame(this.request);
    this.observer.disconnect();
    this.canvas.remove();
    this.painter.dispose();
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
    const moving = this.painter.advance(Math.min(elapsed, 100) / 1000);
    if (moving) {
      this.sample = 0;
      this.adapt(Math.max(elapsed, this.cost));
    }
    this.draw(moving ? this.scale : 1);
    this.time();
    // Where a sample takes long, by software, one has to do.
    const refines = this.sample < this.painter.samples && elapsed < 300;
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
    const { clientWidth: width, clientHeight: height } = this.host;
    if (!width || !height) return;
    const ratio = Math.min(devicePixelRatio, 2);
    if (this.canvas.style.width !== `${width}px` || this.canvas.style.height !== `${height}px`) {
      this.renderer.setPixelRatio(ratio);
      this.renderer.setSize(width, height);
    }
    const [w, h] = [width, height].map((x) => Math.max(1, Math.round(x * ratio * scale)));
    if (this.size !== `${w} ${h}`) this.sample = 0;
    this.size = `${w} ${h}`;
    this.painter.paint(w, h, this.sample++, scale);
  }
}
