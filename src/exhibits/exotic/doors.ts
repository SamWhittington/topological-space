/**
 * The two copies as a plan: tetrahedra whose corners and four of whose edges are the eight ends of each. The other
 * two edges, and the wires between opposite tubes, are where ends meet that do not touch in the plan. Light goes the way that the gluing leads.
 */
import {
  cos,
  exp,
  float,
  fract,
  instanceIndex,
  int,
  mix,
  normalView,
  positionView,
  pow,
  smoothstep,
  uniform,
  varying,
  vec3,
} from 'three/tsl';
import {
  CylinderGeometry,
  Group,
  InstancedMesh,
  Matrix4,
  MeshPhysicalNodeMaterial,
  Quaternion,
  SphereGeometry,
  Vector3,
  Vector4,
} from 'three/webgpu';
import { type Float, type Int, vectors } from '../../engines/nodes';
import { threads } from '../../engines/threads';
import { type Door, PAIRS, partner, ROUNDS } from './model';

/** The size of either copy; the inner one is upside down. */
const SIZES = { '+': 1.12, '-': -0.52 };
const BALL = 0.13;
const TUBE = 0.055;
const STEPS = 260;

const CORNERS = (
  [
    [1, 1, 1],
    [1, -1, -1],
    [-1, -1, 1],
    [-1, 1, -1],
  ] as const
).map((c) => new Vector3(...c));
/** The ends V where an end H runs: by the formulas H(j) meets V(j + 2) and V(j + 3). */
const endsOf = (j: number) => [CORNERS[(j + 2) % 4], CORNERS[(j + 3) % 4]];
const numberOf = (door: Door) => Number(door[1]);
const sizeOf = (door: Door) => SIZES[door[2] as '+' | '-'];

function middle(door: Door): Vector3 {
  const j = numberOf(door);
  const at =
    door[0] === 'V' ? CORNERS[j].clone() : endsOf(j)[0].clone().add(endsOf(j)[1]).divideScalar(2);
  return at.multiplyScalar(sizeOf(door));
}

const DOORS = PAIRS.flat();
const COLOURS = [
  [1, 0.56, 0.16],
  [1, 0.36, 0.2],
  [0.2, 0.75, 1],
  [0.25, 0.45, 1],
  [0.35, 0.95, 0.5],
  [0.8, 0.95, 0.3],
  [0.95, 0.3, 0.65],
  [0.7, 0.4, 1],
];
const pairOf = (door: Door) => PAIRS.findIndex((p) => p.includes(door));

/** A way through a door to the one behind it, bent outwards; a door to itself in the other copy goes straight. */
function leap(from: Vector3, to: Vector3, t: number): Vector3 {
  const at = from.clone().lerp(to, t);
  const bow = from.distanceTo(to) * 0.42 * 4 * t * (1 - t);
  const out = from.clone().add(to);
  if (out.length() < 0.05) out.set(from.y, from.z, from.x);
  return at.addScaledVector(out.normalize(), bow);
}

/** The points of what is shown at a stop: there and back through a pair, or once round a corner. */
function way(stop: number): Vector3[] {
  const legs: ((t: number) => Vector3)[] = [];
  if (stop < PAIRS.length) {
    const [a, b] = PAIRS[stop].map(middle);
    legs.push((t) => leap(a, b, t));
  } else
    for (const [from, to] of ROUNDS[stop - PAIRS.length]) {
      const [a, b, c] = [from, to, partner(to)].map(middle);
      legs.push((t) => a.clone().lerp(b, t));
      legs.push((t) => leap(b, c, t));
    }
  return Array.from({ length: STEPS }, (_, i) => {
    const x = (i / (STEPS - 1)) * legs.length;
    const leg = Math.min(legs.length - 1, Math.floor(x));
    const t = x - leg;
    return legs[leg](t * t * (3 - 2 * t));
  });
}

export function doors() {
  const group = new Group();
  const time = uniform(0);
  const closed = uniform(0);
  /** The colour of each door, and how brightly it shines. */
  const states = DOORS.map((door) => new Vector4(...COLOURS[pairOf(door)], 0));
  const state = vectors(states);

  const lit = (first: number) => {
    const own = state(int(instanceIndex).add(first) as unknown as Int);
    const [tint, bright] = [varying(own.xyz), varying(own.w)] as const;
    const facing = normalView.dot(positionView.normalize().negate()).clamp(0, 1);
    const material = new MeshPhysicalNodeMaterial({
      metalness: 0.35,
      roughness: 0.22,
      clearcoat: 1,
    });
    material.colorNode = tint.mul(0.5);
    material.emissiveNode = tint.mul(
      bright.mul(1.5).add(pow(facing.oneMinus(), 2.5).mul(0.55)).add(0.04),
    );
    return material;
  };
  // The doors V come first in some pairs and last in others, so each kind has a list of its own.
  const kinds = { V: DOORS.filter((d) => d[0] === 'V'), H: DOORS.filter((d) => d[0] === 'H') };
  const order = [...kinds.V, ...kinds.H];
  order.forEach((door, i) =>
    states[i].set(...(COLOURS[pairOf(door)] as [number, number, number]), 0),
  );

  const balls = new InstancedMesh(new SphereGeometry(1, 48, 32), lit(0), 8);
  const place = new Matrix4();
  kinds.V.forEach((door, i) => {
    const r = BALL * Math.abs(sizeOf(door)) ** 0.5;
    balls.setMatrixAt(i, place.makeScale(r, r, r).setPosition(middle(door)));
  });
  const rod = (a: Vector3, b: Vector3, radius: number) =>
    new Matrix4().compose(
      a.clone().add(b).divideScalar(2),
      new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), b.clone().sub(a).normalize()),
      new Vector3(radius, a.distanceTo(b), radius),
    );
  const tubes = new InstancedMesh(new CylinderGeometry(1, 1, 1, 32), lit(8), 8);
  kinds.H.forEach((door, i) => {
    const [a, b] = endsOf(numberOf(door)).map((c) => c.clone().multiplyScalar(sizeOf(door)));
    tubes.setMatrixAt(i, rod(a, b, TUBE * Math.abs(sizeOf(door)) ** 0.5));
  });
  const wire = new MeshPhysicalNodeMaterial({ metalness: 1, roughness: 0.35, color: 0x59617a });
  const wires = new InstancedMesh(new CylinderGeometry(1, 1, 1, 12), wire, 8);
  Object.values(SIZES).forEach((size, n) =>
    [0, 1].forEach((i) => {
      const [a, b] = [CORNERS[i], CORNERS[i + 2]].map((c) => c.clone().multiplyScalar(size));
      wires.setMatrixAt(4 * n + i, rod(a, b, 0.008));
      const [c, d] = [`H${i}`, `H${i + 2}`].map((h) => middle(`${h}${n ? '-' : '+'}` as Door));
      wires.setMatrixAt(4 * n + 2 + i, rod(c, d, 0.008));
    }),
  );

  const glow = new MeshPhysicalNodeMaterial({ metalness: 0, roughness: 0.6 });
  const path = threads(1, STEPS, () => float(0.017), glow, 10);
  // A pulse runs along the way, and a faint light stays on all of it.
  const lag = fract(time.sub(path.s)).toVar();
  const pulse = exp(lag.mul(-7)).add(smoothstep(0.97, 1, lag));
  glow.colorNode = vec3(0);
  glow.emissiveNode = mix(vec3(1, 0.92, 0.8), vec3(1, 0.75, 0.4), closed).mul(
    pulse.mul(2.4).add(0.3),
  );
  const threads8 = new MeshPhysicalNodeMaterial({ metalness: 0, roughness: 0.6 });
  const all = threads(
    PAIRS.length,
    60,
    (s: Float) => cos(s.sub(0.5).mul(2)).mul(0.006),
    threads8,
    8,
  );
  threads8.colorNode = vec3(0.02);
  threads8.emissiveNode = vec3(0.22, 0.27, 0.42).mul(0.55);
  PAIRS.forEach(([a, b], i) =>
    all.set(
      i,
      Array.from({ length: 60 }, (_, j) => leap(middle(a), middle(b), j / 59).toArray()),
    ),
  );
  group.add(balls, tubes, wires, all.mesh, path.mesh);
  group.scale.setScalar(0.68);

  function set(stop: number) {
    const met = stop < PAIRS.length ? PAIRS[stop] : ROUNDS[stop - PAIRS.length].flat();
    order.forEach((door, i) => (states[i].w = (met as readonly Door[]).includes(door) ? 1 : 0));
    closed.value = stop < PAIRS.length ? 0 : 1;
    path.set(
      0,
      way(stop).map((p) => p.toArray()),
    );
  }
  return { group, set, time };
}
