/** The rooms that light goes through. */
import { int, vec4 } from 'three/tsl';
import { Matrix4, Vector4 } from 'three/webgpu';
import type { Cell } from '../maths/cell';
import { type Curvature, dot, type Vec } from '../maths/geometry';
import { SIDES, type Tetrahedron } from '../maths/tetrahedra';
import { type Int, matrices, toMatrix, type Vec4, vectors } from './nodes';

/** Where a ray is, and how it goes on: a cell or several, whose walls are glued in pairs. */
export interface Room {
  k: Curvature;
  /** The planes of the walls round the ray. */
  walls: (() => Vec4)[];
  /** The same by number, for a number that only the shader knows. */
  plane(i: Int): Vec4;
  /** The pairs of walls that meet in an edge. */
  edges: [number, number][];
  /** An edge by number: its walls, the product of their planes, and 1 / (1 - product^2). */
  edge(i: Int): Vec4;
  /** Carries a ray that has left through a wall back into the cell behind it. */
  cross(out: Int, p: Vec4, d: Vec4): void;
  /** The longest way across. */
  width: number;
}

/** A cell glued to itself. It never changes, so the shader has its walls as constants. */
export function cellRoom({ k, faces, edges, circumradius }: Cell): Room {
  const glues = matrices(faces.map((f) => toMatrix(f.glue)));
  return {
    k,
    walls: faces.map((f) => () => vec4(...f.plane)),
    plane: vectors(faces.map((f) => f.plane)),
    edges: edges.map((e) => e.faces),
    edge: vectors(edges.map((e) => [...e.faces, e.product, 1 / (1 - e.product ** 2)])),
    cross(out, p, d) {
      const glue = glues(out);
      p.assign(glue.mul(p));
      d.assign(glue.mul(d));
    },
    width: 2 * circumradius,
  };
}

const EDGES: [number, number][] = SIDES.flatMap((i) =>
  SIDES.filter((j) => j > i).map((j): [number, number] => [i, j]),
);

/** Two tetrahedra glued to one another, whose shape may change from frame to frame. */
export class TetrahedraRoom {
  private readonly planes = Array.from({ length: 8 }, () => new Vector4());
  private readonly glues = Array.from({ length: 8 }, () => new Matrix4());
  private readonly edges = Array.from({ length: 12 }, () => new Vector4());
  private readonly nodes = {
    planes: vectors(this.planes),
    glues: matrices(this.glues),
    edges: vectors(this.edges),
  };

  set(both: Tetrahedron[]): void {
    const { planes, glues, edges } = this;
    both.forEach((tetrahedron, t) => {
      SIDES.forEach((i) => {
        planes[4 * t + i].set(...tetrahedron.planes[i]);
        glues[4 * t + i].copy(toMatrix(tetrahedron.glue[i]));
      });
      EDGES.forEach(([i, j], e) => {
        const [a, b] = [tetrahedron.planes[i], tetrahedron.planes[j]];
        const product = dot(a, [b[0], b[1], b[2], -b[3]] as Vec);
        edges[6 * t + e].set(i, j, product, 1 / (1 - product ** 2));
      });
    });
  }

  /** For one ray, which starts in tetrahedron `start`. The variable `now` says where it has got to. */
  enter(start: Int): Room & { now: Int } {
    const { planes, glues, edges } = this.nodes;
    const now = int(start).toVar();
    const base = () => now.mul(4);
    return {
      now,
      k: -1,
      walls: SIDES.map((i) => () => planes(base().add(i))),
      plane: (i) => planes(base().add(i)),
      edges: EDGES,
      edge: (i) => edges(now.mul(6).add(i)),
      cross(out, p, d) {
        const glue = glues(base().add(out)).toVar();
        p.assign(glue.mul(p));
        d.assign(glue.mul(d));
        now.assign(int(1).sub(now));
      },
      width: Infinity,
    };
  }
}
