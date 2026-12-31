/** Above, the surface d, lit by the lamp at the origin of its space. Below, the crystal, whose atoms rise with the wave. */
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import {
  abs,
  atan,
  attribute,
  cos,
  cross,
  dot,
  float,
  fwidth,
  length,
  mix,
  normalize,
  positionGeometry,
  positionView,
  pow,
  select,
  sin,
  smoothstep,
  sqrt,
  step,
  transformNormalToView,
  uniform,
  varying,
  vec3,
} from 'three/tsl';
import {
  DoubleSide,
  DynamicDrawUsage,
  InstancedBufferAttribute,
  InstancedMesh,
  Mesh,
  MeshBasicNodeMaterial,
  MeshPhysicalNodeMaterial,
  Scene,
  SphereGeometry,
} from 'three/webgpu';
import { grid } from '../../engines/arcs';
import { photograph } from '../../engines/heat';
import type { Float, Vec3, Vec4 } from '../../engines/nodes';
import type { Crystal, Wave } from './model';

const GOLD = vec3(1, 0.55, 0.16);
const BLUE = vec3(0.16, 0.45, 1);
/** Of the surface in the picture. */
const SCALE = 0.5;
const HEIGHT = 0.52;
/** Between atoms, and the plane they stand on. */
const APART = 0.074;
const FLOOR = -0.72;

/**
 * The surface lies on its side, with its third axis to the left, and rests while the lamp moves through it. The light
 * on it falls off with the square of the distance.
 */
function shell(m: Float) {
  const [x, y] = [
    (positionGeometry.x as unknown as Float).mul(2 * Math.PI),
    positionGeometry.y as unknown as Float,
  ];
  const at = vec3(cos(x).add(cos(y)).negate(), sin(x), sin(y)).toVar();
  const across = cross(vec3(sin(x), cos(x), 0), vec3(sin(y), 0, cos(y)));
  const seen = varying(at.sub(vec3(m, 0, 0))) as unknown as Vec3;
  const out = varying(across) as unknown as Vec3;
  const material = new MeshPhysicalNodeMaterial({
    side: DoubleSide,
    transparent: true,
    depthWrite: false,
    roughness: 0.25,
    metalness: 0,
    clearcoat: 0.6,
  });
  material.positionNode = at;
  const outwards = normalize(transformNormalToView(out)) as unknown as Vec3;
  const towards = dot(outwards, normalize(positionView.negate()));
  material.normalNode = outwards.mul(step(0, towards).mul(2).sub(1));

  const far = length(seen).toVar();
  const flux = dot(normalize(out), seen.div(far)).div(far.mul(far).add(0.004)).toVar();
  const side = select(flux.greaterThan(0), GOLD, BLUE);
  const thread = (v: Float) => {
    const u = v.mul(12 / Math.PI).toVar();
    const away = float(0.5)
      .sub(abs(u.fract().sub(0.5)))
      .div(fwidth(u).max(1e-6));
    return smoothstep(2, 0.4, away).mul(smoothstep(0.45, 0.15, fwidth(u)));
  };
  const lines = thread(varying(x) as unknown as Float).max(thread(varying(y) as unknown as Float));
  const rim = pow(abs(towards).oneMinus(), 2.5);
  const lit = photograph(side.mul(abs(flux)));
  material.colorNode = vec3(0.05, 0.06, 0.1);
  material.emissiveNode = lit.mul(lines.mul(0.7).add(0.42)).add(side.mul(rim.mul(0.12)));
  material.opacityNode = abs(flux)
    .mul(0.35)
    .add(lines.mul(0.35))
    .add(rim.mul(0.3))
    .add(0.16)
    .min(0.95);
  return material;
}

/** An atom rises with the size of the wave, and has the colour of its phase. */
function atoms() {
  const at = attribute<'vec4'>('wave') as unknown as Vec4;
  const place = attribute<'vec3'>('place') as unknown as Vec3;
  const height = sqrt(at.x).mul(0.42).toVar();
  const material = new MeshPhysicalNodeMaterial({
    metalness: 0.75,
    roughness: 0.34,
    clearcoat: 0.4,
  });
  const p = positionGeometry;
  // Only the upper half of the box goes up.
  material.positionNode = vec3(p.x, p.y.add(height.mul(step(0, p.y))), p.z)
    .mul(place.z)
    .add(vec3(place.x, FLOOR, place.y));
  const [size, up] = [varying(sqrt(at.x)), varying(step(0, p.y))] as unknown as [Float, Float];
  const phase = varying(atan(at.z, at.y)) as unknown as Float;
  const wheel = (shift: number) => cos(phase.add(shift)).mul(0.5).add(0.5);
  const hue = mix(vec3(wheel(0), wheel(-2.1).mul(0.8), wheel(2.1)), vec3(1, 0.8, 0.5), 0.25);
  material.colorNode = mix(vec3(0.1, 0.12, 0.17), hue, size.min(1).mul(0.6));
  material.emissiveNode = hue
    .mul(size.mul(size).mul(1.5).add(size.mul(0.3)))
    .mul(up.mul(0.75).add(0.25));
  return material;
}

export function look(crystal: Crystal) {
  const scene = new Scene();
  const m = uniform(1);

  const surface = new Mesh(grid(120, 120), shell(m));
  surface.frustumCulled = false;
  surface.scale.setScalar(SCALE);
  surface.position.y = HEIGHT;
  const lamp = new Mesh(new SphereGeometry(0.035, 32, 16), new MeshBasicNodeMaterial());
  (lamp.material as MeshBasicNodeMaterial).colorNode = vec3(9, 7.5, 5.5);
  lamp.position.y = HEIGHT;
  /** Moves the lamp. */
  const tune = (to: number) => {
    m.value = to;
    lamp.position.x = to * SCALE;
  };
  scene.add(lamp, surface);

  const { wide, deep } = crystal;
  const waves = new InstancedBufferAttribute(new Float32Array(4 * wide * deep), 4);
  waves.setUsage(DynamicDrawUsage);
  const box = new RoundedBoxGeometry(APART * 0.8, APART * 0.7, APART * 0.8, 2, APART * 0.12);
  box.setAttribute('wave', waves);
  /** Where each atom stands, and whether it is there. */
  const places = new InstancedBufferAttribute(new Float32Array(3 * wide * deep), 3);
  box.setAttribute('place', places);
  const lattice = new InstancedMesh(box, atoms(), wide * deep);
  lattice.frustumCulled = false;

  scene.add(lattice);

  /** The wave, with this size counted as one, and the atoms that are there. */
  function show(psi: Wave, one: number, there: Crystal['there']) {
    for (let i = 0; i < wide * deep; i++) {
      const [a, b, c, d] = psi.subarray(4 * i, 4 * i + 4);
      waves.setXYZW(i, (a * a + b * b + c * c + d * d) / one, a + c, b + d, 0);
      const [x, y] = [i % wide, Math.floor(i / wide)];
      const [across, back] = [(x - (wide - 1) / 2) * APART, ((deep - 1) / 2 - y) * APART];
      places.setXYZ(i, across, back, there(x, y) ? 1 : 0);
    }
    waves.needsUpdate = true;
    places.needsUpdate = true;
  }
  return { scene, tune, show };
}
