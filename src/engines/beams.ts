/** The beams along the edges of a cell, and the search for the first that a ray meets. */
import { Break, dot, float, If, int, log2, Loop, max, select, vec4 } from 'three/tsl';
import type { Cell } from '../maths/cell';
import { approach, type Float, type Vec4, vectors } from './nodes';

/** Beams in one list: so many bits an integer has to spare. */
const WORD = 30;

/** For a ray from p along d, and beams of the sine `radius`. */
export function beamsOf({ k, faces, edges }: Cell, radius: number, p: Vec4, d: Vec4) {
  const planes = vectors(faces.map((f) => f.plane));
  // A beam is a vector: its two walls, their product, and 1 / (1 - product^2).
  const beams = vectors(edges.map((e) => [...e.faces, e.product, 1 / (1 - e.product ** 2)]));

  /** The line in which two walls meet, and the square of the distance to it, from those to both. */
  const line = (beam: Vec4) => {
    const [e, f] = [planes(int(beam.x)).toVar(), planes(int(beam.y)).toVar()];
    const [a, u, b, v] = [dot(e, p), dot(e, d), dot(f, p), dot(f, d)].map((x) => x.toVar());
    const both = (x: Float, y: Float, s: Float, t: Float) =>
      x
        .mul(s)
        .add(y.mul(t))
        .sub(x.mul(t).add(y.mul(s)).mul(beam.z))
        .mul(beam.w)
        .toVar();
    const square = { a: both(a, b, a, b), b: both(a, b, u, v), d: both(u, v, u, v) };
    return { e, f, a, u, b, v, square };
  };

  /**
   * The first beam within the radius and `margin` of the ray, and about where, between `from` and T. The heights
   * are those of the ray over the walls, and their speeds; `end` shrinks them at T.
   */
  const search = (heights: Float[][], from: Float, T: Float, end: Float, margin: Float) => {
    // Along the ray a height only rises or only falls. A beam counts where both its walls come near.
    const slack = margin.add(radius).toVar();
    const near = heights.map(([a, u]) =>
      select(
        max(a, a.add(u.mul(T)).mul(end))
          .add(slack)
          .greaterThan(0),
        int(-1),
        int(0),
      ).toVar(),
    );
    const first = float(1e9).toVar();
    const beam = vec4(0, 0, 0, 0).toVar();
    // Neighbouring pixels are soon in different cells, so each keeps a list of its own: a bit for each beam.
    for (let start = 0; start < edges.length; start += WORD) {
      const list = int(0).toVar();
      edges.slice(start, start + WORD).forEach(({ faces: [i, j] }, bit) => {
        list.assign(list.bitOr(near[i].bitAnd(near[j]).bitAnd(int(2 ** bit))));
      });
      Loop(WORD, () => {
        If(list.equal(0), () => {
          Break();
        });
        const lowest = list.bitAnd(list.negate()).toVar();
        list.assign(list.bitXor(lowest));
        const candidate = beams(int(log2(float(lowest)).add(0.5)).add(start)).toVar();
        const at = approach(k, line(candidate).square, radius, slack).toVar();
        If(at.greaterThan(from).and(at.lessThan(first)), () => {
          first.assign(at);
          beam.assign(candidate);
        });
      });
    }
    return { first, beam };
  };

  return { line, search };
}
