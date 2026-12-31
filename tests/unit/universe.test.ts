import { describe, expect, it } from 'vitest';
import { ABOUT } from '../../src/exhibits/universe/claims';
import { lampsInSight, settle, sizesOf } from '../../src/exhibits/universe/model';
import { elements } from '../../src/maths/cell';
import {
  add,
  apply,
  asn,
  cn,
  distance,
  dot,
  type Mat,
  multiply,
  ORIGIN,
  rotation,
  scale,
  sn,
  translation,
  unit,
} from '../../src/maths/geometry';
import { fromNumbers, images, place, toNumbers, wrap } from '../../src/maths/pose';
import { cell, SPACES } from '../../src/maths/spaces';
import { Flight } from '../../src/shell/flight';
import { homology } from '../homology';

/** Poses scattered over a universe, many of them far outside its cell. */
const poses = (id: (typeof SPACES)[number], n: number): Mat[] => {
  const { k, circumradius } = cell(id);
  return Array.from({ length: n }, (_, i) => {
    const axis = unit(0, [Math.sin(9 * i + 1), Math.cos(4 * i), Math.sin(5 * i), 0]);
    const way = translation(k, axis, ((i + 1) / n) * circumradius * 1.5);
    return multiply(way, rotation(unit(0, [Math.cos(i), 0.3, Math.sin(2 * i), 0]), i));
  });
};
const close = (a: Mat, b: Mat) =>
  a.forEach((row, i) => row.forEach((x, j) => expect(x).toBeCloseTo(b[i][j], 7)));

describe.each(SPACES)('in %s', (id) => {
  const here = cell(id);
  const { k, faces } = here;
  const sizes = sizesOf(here);
  const inside = (pose: Mat) => faces.every(({ plane }) => dot(plane, place(pose)) < 1e-9);

  it('has the homology that the text gives', () => {
    expect(homology(here)).toEqual(ABOUT[id].homology);
  });

  it('a pose survives as six numbers in an address', () => {
    for (const pose of poses(id, 40)) close(fromNumbers(k, toNumbers(k, pose)), pose);
  });

  it('whoever leaves the cell is carried back into it, by an element of the group', () => {
    for (const pose of poses(id, 40)) {
      const back = wrap(here, pose);
      expect(inside(back)).toBe(true);
      // The lamp nearest to the pose before is the lamp of the cell after.
      const lamps = elements(
        k,
        faces.map((f) => f.glue),
        2.6 * here.circumradius,
      );
      const nearest = Math.min(...lamps.map((g) => distance(k, place(pose), apply(g, ORIGIN))));
      expect(distance(k, place(back), ORIGIN)).toBeCloseTo(nearest, 6);
    }
  });

  it('the craft is kept clear of the lamp and the beams, wherever it is put', () => {
    for (const pose of poses(id, 60)) {
      let at = wrap(here, pose);
      for (let i = 0; i < 30; i++) at = settle(here, sizes, at);
      expect(distance(k, place(at), ORIGIN)).toBeGreaterThan(sizes.lamp);
      for (const { faces: pair, product } of here.edges) {
        const [a, b] = pair.map((i) => dot(faces[i].plane, place(at)));
        const square = (a * a + b * b - 2 * product * a * b) / (1 - product ** 2);
        expect(asn(k, Math.sqrt(square))).toBeGreaterThan(sizes.beam);
      }
    }
  });

  it('takes up a push in full, even if the first frame lasts no time', () => {
    const flight = new Flight(
      k,
      here.inradius,
      translation(k, [1, 0, 0, 0], 0.5 * here.inradius),
      (pose) => settle(here, sizes, pose),
      false,
      () => {},
    );
    const host = new EventTarget() as HTMLElement;
    const deaf = flight.listen(host);
    const before = place(flight.pose);
    host.dispatchEvent(Object.assign(new Event('wheel'), { deltaY: -40 }));
    expect(flight.advance(0)).toBe(true);
    let frames = 0;
    while (flight.advance(1 / 60)) frames++;
    expect(distance(k, before, place(flight.pose))).toBeCloseTo(0.12 * here.inradius, 4);
    expect(frames).toBeLessThan(120);
    deaf();
    host.dispatchEvent(Object.assign(new Event('wheel'), { deltaY: -40 }));
    expect(flight.advance(1 / 60)).toBe(false);
  });

  it('draws every image of the craft that reaches into the cell', () => {
    const toWall = translation(
      k,
      unit(0, [...faces[0].plane.slice(0, 3), 0] as never),
      here.inradius * 0.97,
    );
    const found = images(here, sizes.craft, toWall, 8);
    expect(found).toHaveLength(2);
    expect(distance(k, place(found[1]), ORIGIN)).toBeCloseTo(here.inradius * 1.03, 6);
    expect(images(here, sizes.craft, translation(k, [1, 0, 0, 0], 0), 8)).toHaveLength(1);
  });

  it('counts the lamps in sight, on average over all places', () => {
    const reach = k > 0 ? 2.5 : 3 * here.inradius;
    const group = elements(
      k,
      faces.map((f) => f.glue),
      reach + here.circumradius,
    );
    // Places spread evenly over the volume: a ball around the cell, without what lies outside.
    const n = 1200;
    let [sum, count] = [0, 0];
    for (let i = 0; i < 40 * n && count < n; i++) {
      const [a, b, c] = [2, 3, 5].map((base) => halton(i + 1, base));
      const z = 1 - 2 * a;
      const s = Math.sqrt(1 - z * z);
      const way = [s * Math.cos(2 * Math.PI * b), s * Math.sin(2 * Math.PI * b), z, 0] as const;
      const r = radius(k, here.circumradius, c);
      const p = add(scale(ORIGIN, cn(k, r)), way, sn(k, r));
      if (faces.some(({ plane }) => dot(plane, p) > 0)) continue;
      count++;
      sum += group.filter((g) => distance(k, p, apply(g, ORIGIN)) < reach).length;
    }
    expect(sum / count / lampsInSight(k, ABOUT[id].volume, reach)).toBeCloseTo(1, 1);
  });
});

/** The radius within which lies a share of the ball. */
function radius(k: -1 | 0 | 1, whole: number, share: number) {
  let [low, high] = [0, whole];
  const target = share * lampsInSight(k, 1, whole);
  for (let i = 0; i < 50; i++) {
    const middle = (low + high) / 2;
    if (lampsInSight(k, 1, middle) < target) low = middle;
    else high = middle;
  }
  return low;
}

function halton(i: number, base: number) {
  let [f, r] = [1, 0];
  for (; i > 0; i = Math.floor(i / base)) {
    f /= base;
    r += f * (i % base);
  }
  return r;
}

describe.each(['quaternion', 'octahedral', 'poincare'] as const)('the spherical space %s', (id) => {
  const { k, faces } = cell(id);
  const group = elements(
    k,
    faces.map((f) => f.glue),
    Math.PI,
  );

  it('has the order that the text gives', () => {
    expect(ABOUT[id].claims[0].text).toContain(`${group.length} rotations`);
  });

  it('never counts more images than there are', () => {
    const { volume } = ABOUT[id];
    expect(Math.round(lampsInSight(k, volume, sizesOf(cell(id)).far))).toBe(group.length);
  });

  it('brings light back to where it began at a distance of π', () => {
    const opposite = group.find((g) => distance(k, apply(g, ORIGIN), ORIGIN) > 3.14)!;
    for (const pose of poses(id, 5))
      apply(opposite, place(pose)).forEach((x, i) => expect(x).toBeCloseTo(-place(pose)[i], 9));
  });
});

describe('the quarter-turn space', () => {
  it('turns what passes the third pair of walls by a quarter', () => {
    const { faces } = cell('quarter');
    const up = faces.find(({ plane }) => plane[2] > 0.99)!;
    const [x, y, z] = [0, 1, 2].map((j) => up.glue.map((row) => row[j]));
    expect(Math.abs(x[1])).toBeCloseTo(1, 9);
    expect(Math.abs(y[0])).toBeCloseTo(1, 9);
    expect(z[2]).toBeCloseTo(1, 9);
  });
});
