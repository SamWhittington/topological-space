/**
 * The hyperbolic plane as a disc, (x, y) / (1 + w), which keeps angles and draws a length l as l / (1 + w). The
 * lattice is of light tubes over black glass that mirrors them.
 */
import {
  atan,
  attribute,
  cos,
  cross,
  length,
  mix,
  normalize,
  positionGeometry,
  pow,
  reflector,
  sin,
  sinh,
  transformNormalToView,
  varying,
  vec3,
} from 'three/tsl';
import {
  type BufferGeometry,
  CircleGeometry,
  DynamicDrawUsage,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  MeshBasicNodeMaterial,
  MeshPhysicalNodeMaterial,
  Scene,
  SphereGeometry,
  TorusGeometry,
} from 'three/webgpu';
import { grid } from '../../engines/arcs';
import type { Float, Vec3, Vec4 } from '../../engines/nodes';
import type { Lattice } from './model';

/** In the lengths of the hyperbolic plane. */
const TUBE = 0.055;
const BEAD = 0.13;
const RISE = 0.95;
/** Of the disc in the picture. */
export const RADIUS = 1.5;

const v = (x: unknown) => varying(x as Float) as unknown as Float;
const four = (name: string) => attribute<'vec4'>(name) as unknown as Vec4;
const flat = (p: Vec3): Vec3 => vec3(p.x, 0, p.y.negate()).div(p.z.add(1));

/** Light by the size of the wave, in the colour of its phase. */
function dress(material: MeshPhysicalNodeMaterial, size: Float, re: Float, im: Float, ours: Float) {
  const phase = atan(im, re.add(1e-9));
  const wheel = (shift: number) => cos(phase.add(shift)).mul(0.5).add(0.5);
  const hue = mix(vec3(wheel(0), wheel(-2.1).mul(0.85), wheel(2.1)), vec3(1, 0.85, 0.6), 0.18);
  const rest = mix(vec3(0.02, 0.05, 0.1), vec3(0.13, 0.085, 0.03), ours);
  material.colorNode = mix(vec3(0.09, 0.13, 0.2), vec3(0.34, 0.23, 0.1), ours);
  material.emissiveNode = rest.add(hue.mul(pow(size, 1.4).mul(1.7)));
}

const instanced = (shape: BufferGeometry) =>
  new InstancedBufferGeometry().copy(shape as InstancedBufferGeometry);

export function look() {
  const scene = new Scene();

  // The links: arcs of geodesics as (sinh((1 - s) l) a + sinh(s l) b) / sinh l.
  const tubes = new MeshPhysicalNodeMaterial({ metalness: 0.6, roughness: 0.35 });
  {
    const [from, to, waves] = [four('start'), four('finish'), four('waves')];
    const s = positionGeometry.x as unknown as Float;
    const turn = positionGeometry.y as unknown as Float;
    const span = to.w;
    const on = (t: Float) =>
      from.xyz
        .mul(sinh(t.oneMinus().mul(span)))
        .add(to.xyz.mul(sinh(t.mul(span))))
        .div(sinh(span));
    const [re, im] = [mix(waves.x, waves.z, s), mix(waves.y, waves.w, s)];
    const place = on(s).toVar();
    const middle = flat(place).toVar();
    const tangent = flat(on(s.add(0.02))).sub(flat(on(s.sub(0.02))));
    const up = vec3(0, 1, 0);
    const across = normalize(cross(up, tangent));
    const out = across
      .mul(cos(turn))
      .add(up.mul(sin(turn)))
      .toVar();
    const size = mix(length(waves.xy), length(waves.zw), s) as unknown as Float;
    const above = up.mul(size.mul(RISE).add(BEAD)).add(out.mul(TUBE));
    tubes.positionNode = middle.add(above.div(place.z.add(1)));
    tubes.normalNode = normalize(varying(transformNormalToView(out)));
    dress(tubes, v(size), v(re), v(im), v(from.w));
  }
  const beads = new MeshPhysicalNodeMaterial({ metalness: 0.6, roughness: 0.25, clearcoat: 0.6 });
  {
    const [at, waves] = [four('start'), four('waves')];
    const size = length(waves.xy) as unknown as Float;
    const above = vec3(0, size.mul(RISE).add(BEAD), 0).add(positionGeometry.mul(BEAD));
    beads.positionNode = flat(at.xyz).add(above.div(at.z.add(1)));
    dress(beads, v(size), v(waves.x), v(waves.y), v(at.w));
  }

  const mirror = reflector({ resolutionScale: 0.5 });
  mirror.target.rotateX(-Math.PI / 2);
  const glass = new MeshPhysicalNodeMaterial({ roughness: 0.35, metalness: 0.3 });
  glass.colorNode = vec3(0.006, 0.009, 0.018);
  glass.emissiveNode = mirror.rgb.mul(0.32).add(vec3(0.002, 0.005, 0.014));
  const plate = new Mesh(new CircleGeometry(1, 192).rotateX(-Math.PI / 2), glass);
  const rim = new MeshBasicNodeMaterial();
  rim.colorNode = vec3(0.3, 0.6, 1.2);
  const edge = new Mesh(new TorusGeometry(1, 0.003, 8, 256).rotateX(Math.PI / 2), rim);
  scene.add(mirror.target, plate, edge);
  scene.scale.setScalar(RADIUS);

  let drawn: { lattice: Lattice; meshes: Mesh[]; waves: InstancedBufferAttribute[] } | undefined;

  /** Puts up a lattice, with the sites of the device in gold. */
  function build(lattice: Lattice) {
    if (drawn?.lattice === lattice) return;
    for (const mesh of drawn?.meshes ?? []) {
      scene.remove(mesh);
      mesh.geometry.dispose();
    }
    const { points, links, built } = lattice;
    const length = Math.acosh(
      points[links[0][0]][2] * points[links[0][1]][2] -
        points[links[0][0]][0] * points[links[0][1]][0] -
        points[links[0][0]][1] * points[links[0][1]][1],
    );
    const make = (
      shape: BufferGeometry,
      material: MeshPhysicalNodeMaterial,
      count: number,
      lists: Record<string, number[]>,
    ) => {
      const geometry = instanced(shape);
      geometry.instanceCount = count;
      for (const [name, list] of Object.entries(lists))
        geometry.setAttribute(name, new InstancedBufferAttribute(new Float32Array(list), 4));
      const waves = new InstancedBufferAttribute(new Float32Array(4 * count), 4);
      waves.setUsage(DynamicDrawUsage);
      geometry.setAttribute('waves', waves);
      const mesh = new Mesh(geometry, material);
      mesh.frustumCulled = false;
      scene.add(mesh);
      return { mesh, waves };
    };
    const all = [
      make(grid(10, 8), tubes, links.length, {
        start: links.flatMap(([a, b]) => [...points[a], a < built && b < built ? 1 : 0]),
        finish: links.flatMap(([, b]) => [...points[b], length]),
      }),
      make(new SphereGeometry(1, 16, 10), beads, points.length, {
        start: points.flatMap((p, i) => [...p, i < built ? 1 : 0]),
      }),
    ];
    drawn = { lattice, meshes: all.map((m) => m.mesh), waves: all.map((m) => m.waves) };
  }

  /** The state of the photon, with this size counted as one. */
  function show(psi: Float64Array, one: number) {
    if (!drawn) return;
    const { lattice, waves } = drawn;
    lattice.links.forEach(([a, b], i) =>
      waves[0].setXYZW(
        i,
        psi[2 * a] / one,
        psi[2 * a + 1] / one,
        psi[2 * b] / one,
        psi[2 * b + 1] / one,
      ),
    );
    lattice.points.forEach((_, i) =>
      waves[1].setXYZW(i, psi[2 * i] / one, psi[2 * i + 1] / one, 0, 0),
    );
    for (const list of waves) list.needsUpdate = true;
  }
  return { scene, build, show };
}
