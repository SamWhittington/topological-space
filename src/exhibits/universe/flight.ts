/** How you move: every push is taken up smoothly, and glued walls let you through. */
import type { Cell } from '../../maths/cell';
import {
  add,
  asn,
  cn,
  dot,
  form,
  type Mat,
  multiply,
  rotation,
  scale,
  sn,
  straighten,
  translation,
  type Vec,
} from '../../maths/geometry';
import { place, wrap } from '../../maths/pose';
import type { Sizes } from './model';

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

/** Shares of a push that are still to come fade at this rate, per second. */
const EASE = 9;

/** Pushed out of the lamp and the beams, so that the craft slides along them. */
export function avoid({ k, faces, edges }: Cell, { craft, lamp, beam }: Sizes, pose: Mat): Mat {
  const push = (away: Vec, distance: number, least: number) => {
    const p = place(pose);
    const tangent = add(away, p, -k * form(k, away, p));
    const size = Math.sqrt(form(k, tangent, tangent));
    if (distance >= least || size < 1e-9) return;
    const way = least - distance;
    const at = add(scale(p, cn(k, way)), tangent, sn(k, way) / size);
    pose = straighten(k, pose.map((row, i) => [row[0], row[1], row[2], at[i]]) as unknown as Mat);
  };
  const [x, y, z] = place(pose);
  push([x, y, z, 0], asn(k, Math.hypot(x, y, z)), lamp + craft);
  for (const { faces: pair, product } of edges) {
    const p = place(pose);
    const [e, f] = pair.map((i) => faces[i].plane);
    const [a, b] = [dot(e, p), dot(f, p)];
    const square = (a * a + b * b - 2 * product * a * b) / (1 - product ** 2);
    const covector = add(scale(e, a - product * b), f, b - product * a);
    const away: Vec = [covector[0], covector[1], covector[2], k * covector[3]];
    push(away, asn(k, Math.sqrt(Math.max(square, 0))), beam + craft * 0.6);
  }
  return pose;
}

export class Flight {
  private readonly left: Push = [0, 0, 0, 0, 0, 0];
  private readonly held = new Set<string>();
  private readonly fingers = new Map<number, { x: number; y: number }>();

  constructor(
    private readonly cell: Cell,
    private readonly sizes: Sizes,
    public pose: Mat,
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
      this.left[5] -= (spread() - before) * 0.004 * this.cell.inradius;
      touch();
    });
    for (const type of ['pointerup', 'pointercancel'] as const)
      on(type, (e) => this.fingers.delete(e.pointerId));
    on('wheel', (e) => {
      e.preventDefault();
      this.left[5] += Math.max(-60, Math.min(60, e.deltaY)) * 0.003 * this.cell.inradius;
      touch();
    });
    on('keydown', (e) => {
      if (!(e.code in KEYS) || e.metaKey || e.ctrlKey || e.altKey) return;
      e.preventDefault();
      this.held.add(e.code);
      touch();
    });
    on('keyup', (e) => this.held.delete(e.code));
    on('blur', () => this.held.clear());
    return () => stop.abort();
  }

  /** Moves on by some seconds; false when there is nothing left to do. */
  advance(seconds: number): boolean {
    const { cell, sizes, left } = this;
    const step = cell.inradius * seconds;
    for (const key of this.held) {
      const [axis, sign] = KEYS[key];
      left[axis] += sign * (axis < 3 ? 0.9 * seconds : 0.7 * step);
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
      this.pose = avoid(cell, sizes, multiply(this.pose, translation(cell.k, ahead, way)));
    }
    this.pose = straighten(cell.k, wrap(cell, this.pose));
    return true;
  }
}
