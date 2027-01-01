/** How you move: every push is taken up smoothly, and glued walls let you through. */
import {
  type Curvature,
  type Mat,
  multiply,
  rotation,
  straighten,
  translation,
  type Vec,
} from '../maths/geometry';

/** Turns about, then moves along, the axes of the craft: right, up, back. */
type Push = [number, number, number, number, number, number];

const KEYS: Record<string, [axis: number, sign: number]> = {
  KeyW: [5, -1],
  KeyS: [5, 1],
  KeyA: [3, -1],
  KeyD: [3, 1],
  ArrowLeft: [1, 1],
  ArrowRight: [1, -1],
  ArrowUp: [0, 1],
  ArrowDown: [0, -1],
  KeyQ: [2, 1],
  KeyE: [2, -1],
};

/** A key that was down for no frame at all counts as if it had been held for so long, in seconds. */
const TAP = 0.1;

/** Shares of a push that are still to come fade at this rate, per second. */
const EASE = 9;

export class Flight {
  private readonly left: Push = [0, 0, 0, 0, 0, 0];
  /** The keys that are down, and whether a frame has seen them. */
  private readonly held = new Map<string, boolean>();
  private readonly fingers = new Map<number, { x: number; y: number }>();

  constructor(
    private readonly k: Curvature,
    /** The size of things here: speeds are in proportion to it. */
    private readonly unit: number,
    public pose: Mat,
    /** Where a step really ends: clear of what stands in the way, and back in the cell. */
    private readonly settle: (pose: Mat) => Mat,
    /** Whether the craft flies by itself, until it is touched. */
    public drifts: boolean,
    private readonly touched: () => void,
  ) {}

  /** Takes the pointer, the wheel and the keys of an element, until the function returned is called. */
  listen(host: HTMLElement): () => void {
    const stop = new AbortController();
    const on = <K extends keyof HTMLElementEventMap>(
      type: K,
      act: (event: HTMLElementEventMap[K]) => void,
    ) => host.addEventListener(type, act, { signal: stop.signal, passive: false });
    const touch = () => {
      this.drifts = false;
      this.touched();
    };
    on('pointerdown', (e) => {
      host.setPointerCapture(e.pointerId);
      this.fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      touch();
    });
    on('pointermove', (e) => {
      const finger = this.fingers.get(e.pointerId);
      if (!finger) return;
      const [dx, dy] = [e.clientX - finger.x, e.clientY - finger.y];
      const spread = () => {
        const [a, b] = [...this.fingers.values()];
        return b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
      };
      const before = spread();
      Object.assign(finger, { x: e.clientX, y: e.clientY });
      const share = 1 / this.fingers.size;
      // The sky follows the pointer; two fingers that part take you forwards.
      const angle = (1.4 / host.clientHeight) * share;
      this.left[1] += dx * angle;
      this.left[0] += dy * angle;
      this.left[5] -= (spread() - before) * 0.004 * this.unit;
      touch();
    });
    for (const type of ['pointerup', 'pointercancel'] as const)
      on(type, (e) => this.fingers.delete(e.pointerId));
    on('wheel', (e) => {
      e.preventDefault();
      this.left[5] += Math.max(-60, Math.min(60, e.deltaY)) * 0.003 * this.unit;
      touch();
    });
    on('keydown', (e) => {
      if (!(e.code in KEYS) || e.metaKey || e.ctrlKey || e.altKey) return;
      e.preventDefault();
      if (!this.held.has(e.code)) this.held.set(e.code, false);
      touch();
    });
    on('keyup', (e) => {
      // On a slow machine a key may go down and up between two frames.
      if (this.held.get(e.code) === false) {
        this.push(e.code, TAP);
        touch();
      }
      this.held.delete(e.code);
    });
    on('blur', () => this.held.clear());
    return () => stop.abort();
  }

  /** What a key does in some seconds. */
  private push(key: string, seconds: number): void {
    const [axis, sign] = KEYS[key];
    this.left[axis] += sign * seconds * (axis < 3 ? 0.9 : 0.7 * this.unit);
  }

  /** Moves on by some seconds; false when there is nothing left to do. */
  advance(seconds: number): boolean {
    const { k, unit, left } = this;
    const step = unit * seconds;
    for (const key of this.held.keys()) {
      this.push(key, seconds);
      this.held.set(key, true);
    }
    if (this.drifts) {
      left[5] -= 0.13 * step;
      left[1] += 0.035 * seconds;
      left[0] += 0.012 * seconds;
    }
    if (left.every((x) => Math.abs(x) < 1e-6)) {
      left.fill(0);
      return this.held.size > 0;
    }
    const share = 1 - Math.exp(-EASE * seconds);
    const now = left.map((x) => x * share);
    now.forEach((x, i) => (left[i] -= x));
    const turn = Math.hypot(now[0], now[1], now[2]);
    const way = Math.hypot(now[3], now[4], now[5]);
    if (turn)
      this.pose = multiply(
        this.pose,
        rotation([now[0] / turn, now[1] / turn, now[2] / turn, 0], turn),
      );
    if (way) {
      const ahead: Vec = [now[3] / way, now[4] / way, now[5] / way, 0];
      this.pose = this.settle(multiply(this.pose, translation(k, ahead, way)));
    }
    this.pose = straighten(k, this.pose);
    return true;
  }
}
