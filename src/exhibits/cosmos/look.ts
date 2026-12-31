/** The polytope as a cut stone: light bends into it, is thrown about between its facets, and leaves in colours. */
import {
  abs,
  atan,
  attribute,
  cameraPosition,
  dot,
  exp,
  float,
  Fn,
  hash,
  If,
  int,
  Loop,
  max,
  min,
  mix,
  normalize,
  positionLocal,
  pow,
  reflect,
  refract,
  smoothstep,
  uniform,
  varying,
  vec3,
  vec4,
} from 'three/tsl';
import {
  BufferGeometry,
  Float32BufferAttribute,
  Mesh,
  MeshBasicNodeMaterial,
  Scene,
  Vector4,
} from 'three/webgpu';
import { type Float, type Int, type Vec3, type Vec4, vectors } from '../../engines/nodes';
import { type Facet, polygons, SETS } from './model';

const COUNT = SETS.length;
/** How often light is thrown back inside, and the refractive index for red, green and blue. */
const BOUNCES = 5;
const INDEX = [2.02, 2.08, 2.17] as const;
const ROWS = 7;
const COLUMNS = 14;

/** A hall of windows: rows of them by height, each with a light of its own, warm on one side and cool on the other. */
const room = Fn(([way]: [Vec3]) => {
  const row = way.y
    .clamp(-0.999, 0.999)
    .mul(ROWS / 2)
    .toVar();
  const column = atan(way.z, way.x)
    .mul(COLUMNS / (2 * Math.PI))
    .add(row.floor().mul(0.5))
    .toVar();
  const lot = hash(row.floor().add(20).mul(37).add(column.floor().add(COLUMNS)));
  const pane = (x: Float) => smoothstep(0.5, 0.38, abs(x.fract().sub(0.5)));
  const power = pow(lot, 5).mul(8).mul(way.y.mul(0.35).add(0.75));
  const warm = smoothstep(-0.7, 0.7, way.x.mul(-0.8).add(way.z.mul(0.5)));
  const colour = mix(vec3(0.42, 0.66, 1.25), vec3(1.3, 0.78, 0.42), warm);
  return colour.mul(power.mul(pane(row)).mul(pane(column)).min(3.6).add(0.025));
}).setLayout({ name: 'room', type: 'vec3', inputs: [{ name: 'way', type: 'vec3' }] });

export function look() {
  const scene = new Scene();
  const stores = Array.from({ length: COUNT }, () => new Vector4());
  /** Planes n . x + b >= 0 of the facets. */
  const plane = vectors(stores);
  /** The facet that is pointed out, or -1. */
  const chosen = uniform(-1);

  /** The light that comes out against a ray that enters at p in the direction d, for one colour. */
  const inside = Fn(([p, d, index]: [Vec3, Vec3, Float]) => {
    const at = p.toVar();
    const way = d.toVar();
    const share = float(1).toVar();
    const light = vec3(0).toVar();
    Loop(BOUNCES, () => {
      const far = float(1e3).toVar();
      const next = float(1e3).toVar();
      const normal = vec3(0, 1, 0).toVar();
      Loop({ start: int(0), end: int(COUNT), type: 'int' }, ({ i }) => {
        const n = plane(i as unknown as Int).toVar();
        const closing = dot(n.xyz, way).toVar();
        const t = dot(n.xyz, at).add(n.w).div(closing.negate()).toVar();
        If(closing.lessThan(-1e-5).and(t.greaterThan(-1e-3)), () => {
          If(t.lessThan(far), () => {
            next.assign(far);
            far.assign(t);
            normal.assign(n.xyz);
          }).Else(() => {
            next.assign(min(next, t));
          });
        });
      });
      at.addAssign(way.mul(far));
      share.mulAssign(exp(far.mul(-0.07)));
      // Where two facets are met at once there is an edge.
      light.addAssign(
        vec3(0.75, 0.88, 1).mul(smoothstep(0.03, 0, next.sub(far)).mul(share).mul(0.34)),
      );
      const out = refract(way, normal, index).toVar();
      const leaves = dot(out, out).greaterThan(0.5);
      const facing = dot(way, normal).negate();
      const kept = mix(0.06, 1, pow(facing.oneMinus(), 5)).toVar();
      If(leaves, () => {
        light.addAssign(room(out).mul(share).mul(kept.oneMinus()));
        share.mulAssign(kept);
      });
      way.assign(reflect(way, normal));
    });
    return light;
  }).setLayout({
    name: 'inside',
    type: 'vec3',
    inputs: [
      { name: 'p', type: 'vec3' },
      { name: 'd', type: 'vec3' },
      { name: 'index', type: 'float' },
    ],
  });

  const material = new MeshBasicNodeMaterial();
  const own = varying(attribute<'vec4'>('own')) as unknown as Vec4;
  const normal = own.xyz;
  const rank = varying(attribute<'float'>('rank')) as unknown as Float;
  const facet = varying(attribute<'float'>('facet')) as unknown as Float;
  const edge = varying(attribute<'float'>('edge')) as unknown as Float;
  const way = normalize(positionLocal.sub(cameraPosition)).toVar();
  const facing = dot(way, normal).negate().clamp(0, 1);
  const thrown = mix(0.06, 1, pow(facing.oneMinus(), 5));
  const [red, green, blue] = INDEX.map((n) =>
    inside(positionLocal, refract(way, normal, float(1 / n)), float(n)),
  );
  const through = vec3(red.x, green.y, blue.z);
  // Clear where a chord makes the facet, blue where two do, and violet where three.
  const tint = mix(
    mix(vec3(1, 0.94, 0.84), vec3(0.32, 0.68, 1), smoothstep(1, 2, rank)),
    vec3(0.78, 0.36, 1),
    smoothstep(2, 3, rank),
  );
  const line = smoothstep(0.012, 0.004, edge);
  const lit = abs(facet.sub(chosen)).lessThan(0.5).select(1, 0);
  material.colorNode = vec4(
    through
      .mul(tint)
      .mul(thrown.oneMinus())
      .add(room(reflect(way, normal) as unknown as Vec3).mul(thrown))
      .add(tint.mul(line.mul(0.6).add(smoothstep(1, 2, rank).mul(0.13))))
      .add(vec3(1, 0.62, 0.2).mul(max(lit.mul(0.35), lit.mul(line).mul(3)))),
    1,
  );
  const stone = new Mesh(new BufferGeometry(), material);
  stone.frustumCulled = false;
  scene.add(stone);

  function cut(facets: Facet[]) {
    const lists: Record<'position' | 'own' | 'rank' | 'facet' | 'edge', number[]> = {
      position: [],
      own: [],
      rank: [],
      facet: [],
      edge: [],
    };
    polygons(facets).forEach((polygon, i) => {
      const { chords, n, b } = facets[i];
      stores[i].set(n[0], n[1], n[2], b);
      // A fan round the middle: the distance to the rim is linear on each of its triangles.
      const middle = [0, 1, 2].map(
        (k) => polygon.reduce((sum, p) => sum + p[k], 0) / polygon.length,
      );
      polygon.forEach((p, k) => {
        const q = polygon[(k + 1) % polygon.length];
        const [u, v] = [p, q].map((x) => x.map((c, j) => c - middle[j]));
        const area = Math.hypot(
          u[1] * v[2] - u[2] * v[1],
          u[2] * v[0] - u[0] * v[2],
          u[0] * v[1] - u[1] * v[0],
        );
        const far = area / Math.hypot(...p.map((c, j) => c - q[j]));
        lists.position.push(...middle, ...q, ...p);
        for (let j = 0; j < 3; j++) {
          // Outwards.
          lists.own.push(-n[0], -n[1], -n[2], b);
          lists.rank.push(chords.length);
          lists.facet.push(i);
          lists.edge.push(j ? 0 : far);
        }
      });
    });
    const geometry = new BufferGeometry();
    for (const [name, list] of Object.entries(lists))
      geometry.setAttribute(
        name,
        new Float32BufferAttribute(list, name === 'position' ? 3 : name === 'own' ? 4 : 1),
      );
    stone.geometry.dispose();
    stone.geometry = geometry;
  }
  return { scene, cut, chosen };
}
