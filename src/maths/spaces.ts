/** Closed 3-manifolds of constant curvature, each by generators of its group. */
import { cellOf, type Cell } from './cell';
import {
  type Curvature,
  type Mat,
  multiply,
  rotation,
  translation,
  unit,
  type Vec,
} from './geometry';

const X: Vec = [1, 0, 0, 0];
const Y: Vec = [0, 1, 0, 0];
const Z: Vec = [0, 0, 1, 0];
const GOLDEN = (1 + Math.sqrt(5)) / 2;

/** One of each pair of opposite faces of the cube, the octahedron and the dodecahedron. */
const CUBE = [X, Y, Z];
const OCTAHEDRON = [1, -1].flatMap((s) => [1, -1].map((t) => unit(0, [1, s, t, 0])));
export const DODECAHEDRON = [1, -1].flatMap((s) =>
  [[0, s, GOLDEN, 0] as const, [s, GOLDEN, 0, 0] as const, [GOLDEN, 0, s, 0] as const].map((v) =>
    unit(0, v),
  ),
);

/** Each face of a regular solid glued to the opposite one, after a turn. */
const regular = (k: Curvature, normals: Vec[], inradius: number, turn: number): Mat[] =>
  normals.map((v) => multiply(translation(k, v, 2 * inradius), rotation(v, turn)));

/** Half a turn about an axis along v, with a shift. */
const screw = (v: Vec, x: number, y: number, z: number): Mat => {
  const [a, b, c] = rotation(v, Math.PI);
  return [
    [a[0], a[1], a[2], x],
    [b[0], b[1], b[2], y],
    [c[0], c[1], c[2], z],
    [0, 0, 0, 1],
  ];
};

/** The dodecahedron with dihedral angles of 72 degrees. */
const SEIFERT_WEBER = Math.acosh(
  Math.sqrt((1 + Math.cos((2 * Math.PI) / 5)) / (1 - 1 / Math.sqrt(5))),
);

/** Generators for the last two were computed by SnapPy, in 212 bits, about a point of greatest injectivity radius. */
const GROUPS = {
  torus: [0, regular(0, CUBE, 1, 0)],
  quarter: [
    0,
    [
      translation(0, X, 2),
      translation(0, Y, 2),
      multiply(translation(0, Z, 2), rotation(Z, Math.PI / 2)),
    ],
  ],
  wendt: [0, [screw(X, Math.SQRT2, Math.SQRT2, 0), screw(Y, 0, Math.SQRT2, Math.SQRT2)]],
  quaternion: [1, regular(1, CUBE, Math.PI / 4, Math.PI / 2)],
  octahedral: [1, regular(1, OCTAHEDRON, Math.PI / 6, Math.PI / 3)],
  poincare: [1, regular(1, DODECAHEDRON, Math.PI / 10, Math.PI / 5)],
  seifert: [-1, regular(-1, DODECAHEDRON, SEIFERT_WEBER, (3 * Math.PI) / 5)],
  weeks: [
    -1,
    [
      [
        [-0.75012202401810668, -0.98682670257017002, -0.27801739440242174, -0.78345622941734749],
        [0.51233463131992063, 0.041600778509528667, -0.88755631040698446, 0.22797719922303017],
        [0.45447367602710975, -1.2067793818697108, 0.44397668205548296, -0.92735003796647952],
        [0.17809027926401338, 1.1966093941566542, -0.24932944058527548, 1.589262520697841],
      ],
      [
        [0.24248949350274304, -0.76977763526542065, -0.65049582355179436, 0.27295343682094758],
        [0.36087497930455947, -0.62869898684205616, 0.75196659408812638, 0.30157407940469805],
        [-1.5221775534315556, -0.16875424829794072, 0.12166492988621815, -1.1663210774283801],
        [1.2272148994035883, -0.12766369934187985, -0.05831749520549187, 1.589262520697841],
      ],
    ],
  ],
  meyerhoff: [
    -1,
    [
      [
        [1.2657749167863137, 0.4778393590161627, 0.74517155955745651, -1.177198898302096],
        [0.26663622423995764, -0.92937634816064141, 0.26707495257921693, -0.078513074659841073],
        [0.23322164099061612, -0.20054071765099227, -1.0822983141579217, 0.51573108699341552],
        [-0.85303771890151281, -0.36371338850991186, -0.89329688474636593, 1.630319018826567],
      ],
      [
        [0.53164094204680268, -0.53277222060119866, 0.72483083730919329, -0.30309746455404468],
        [-0.26569875565950268, 0.8323421083443977, 1.3196517190382566, -1.2267313779482578],
        [-0.83589038158518658, -0.47949646680355418, 0.36410515621448991, -0.24739069603705552],
        [0.22792685240236329, -0.45448485788265963, -1.18297631720037, 1.630319018826567],
      ],
    ],
  ],
} satisfies Record<string, [Curvature, Mat[]]>;

export type SpaceId = keyof typeof GROUPS;
export const SPACES = Object.keys(GROUPS) as SpaceId[];

const cells = new Map<SpaceId, Cell>();

export function cell(id: SpaceId): Cell {
  const known = cells.get(id) ?? cellOf(...(GROUPS[id] as [Curvature, Mat[]]));
  cells.set(id, known);
  return known;
}
