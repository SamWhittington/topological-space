import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Mesh, MeshPhysicalMaterial, Scene as Space, SphereGeometry } from 'three/webgpu';
import { type Label, Labels } from '../../engines/labels';
import { studio } from '../../engines/studio';
import { swarm, type Triple } from '../../engines/swarm';
import type { Scene } from '../../shell/Canvas';
import { calm } from '../../shell/motion';
import { ceiling, common, local, primes, rankAt } from './model';

export interface View {
  numbers: number[];
  lambda: number;
  /** Whether the ceilings are shown as well. */
  ceilings: boolean;
}

/** These always have a place; others come when they divide. */
const FIRST = [2, 3, 5, 7];
/** Three numbers up to 1000 have at most so many primes together, and then there are the size and the rest. */
const MOST = 14;
const RED: Triple = [1, 0.2, 0.12];
const TAN: Triple = [1, 0.72, 0.35];
/** Of the heights, unless the staircase would leave the picture; and its length from left to right. */
const SCALE = 0.36;
const [TALL, WIDE] = [2.35, 4.3];
const GOLD: Triple = [1, 0.5, 0.1];
const BLUE: Triple = [0.15, 0.48, 1];
const GREEN: Triple = [0.3, 1, 0.55];
const WHITE: Triple = [1, 0.93, 0.8];

export async function enter(host: HTMLElement, view: View): Promise<Scene<View>> {
  const scene = new Space();
  const floor = new Mesh(
    new RoundedBoxGeometry(WIDE + 0.5, 0.06, 1.5, 3, 0.03),
    new MeshPhysicalMaterial({ color: 0x0c1322, roughness: 0.25, metalness: 0.3, clearcoat: 1 }),
  );
  floor.position.y = -0.035;
  const bars = swarm(new RoundedBoxGeometry(1, 1, 1, 3, 0.06), 5 * MOST, calm);
  const lamps = swarm(new SphereGeometry(1, 20, 14), 3 * MOST, calm);
  scene.add(floor, bars.mesh, lamps.mesh);
  const labels = new Labels(host);

  function show() {
    const { numbers, lambda, ceilings } = view;
    const own = primes(numbers);
    const around = [...new Set([...FIRST, ...own])].sort((a, b) => a - b);
    const places = [Infinity, ...around];
    const apart = WIDE / (places.length + 1);
    const spot = (i: number) => (i - places.length / 2) * apart;
    const wide = 0.72 * apart;
    const up = local(numbers, Infinity, lambda) - common(numbers);
    const over = (place: number) => ceiling(numbers, place, lambda) - common(numbers);
    const scale = Math.min(SCALE, TALL / (ceilings ? over(Infinity) : up));
    const words: Label[] = [];
    const tops: Triple[] = [];
    // The number 0 is for what is left over, which so stays itself when primes come and go.
    let [n, m, level, most] = [1, 0, 0, 0];
    // A staircase: every place goes on from where the one before it has ended.
    const stair = (i: number, from: number, to: number, colour: Triple) => {
      const high = scale * Math.abs(to - from);
      const middle = (scale * (from + to)) / 2;
      const last = i === places.length;
      bars.put(last ? 0 : n++, [spot(i), middle, 0], [wide, high + 0.014, 0.62], colour, 0.5);
      if (!last)
        bars.put(
          n++,
          [spot(i) + apart / 2, scale * to, 0],
          [apart + wide, 0.01, 0.02],
          WHITE,
          0.35,
        );
    };
    places.forEach((place, i) => {
      const next = level + local(numbers, place, lambda) - common(numbers);
      stair(i, level, next, i ? BLUE : GOLD);
      level = next;
      // The ceiling goes as far up, or as little down, as it may at this place.
      most += over(place);
      tops.push([spot(i) + apart / 2, scale * most, 0]);
      // Lamps for the rank that is left modulo the prime.
      numbers.forEach((_, k) => {
        const on = !i || k < rankAt(numbers, place);
        const x = spot(i) + 0.15 * (k - (numbers.length - 1) / 2);
        lamps.put(
          m++,
          [x, 0.05, 0.52],
          [0.045, 0.045, 0.045],
          on ? GREEN : [0.12, 0.14, 0.2],
          on ? 1 : 0.1,
        );
      });
      words.push({
        text: i ? `at ${place}` : 'size',
        at: [spot(i), -0.2, 0.75],
        colour: i ? (own.includes(place) ? '#7fb4ff' : '#5b6478') : '#ffb050',
      });
    });
    stair(places.length, 0, Math.max(0, level), WHITE);
    words.push({ text: 'left over', at: [spot(places.length), -0.2, 0.75] });
    const lost = most - Math.max(0, level);
    if (ceilings) {
      // After the staircase, so that its steps stay where they are when this comes and goes.
      for (const at of tops) bars.put(n++, at, [apart + wide, 0.022, 0.1], TAN, 0.9);
      const high = scale * lost;
      const middle = scale * (most - lost / 2);
      bars.put(
        n++,
        [spot(places.length), middle, 0],
        [wide, high, 0.62],
        RED,
        high > 1e-3 ? 0.5 : 0,
      );
      if (high > 0.06)
        words.push({ text: 'lost', at: [spot(places.length), middle, 0.5], colour: '#ff9a8a' });
    }
    bars.keep(n);
    lamps.keep(m);
    labels.set(words);
  }
  show();

  const easel = await studio(host, {
    scene,
    from: [0.3, 1.7, 7.2],
    at: [0.78, 0.66, 0],
    field: 36,
    reach: [2.5, 14],
    glow: 0.3,
    labels,
    advance: (seconds) => [bars, lamps].map((s) => s.advance(seconds)).some(Boolean),
  });
  easel.wake();
  return {
    set(next) {
      view = next;
      show();
      easel.wake();
    },
    dispose: () => easel.dispose(),
  };
}
