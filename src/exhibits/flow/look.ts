/** Molten metal: dark crust, glowing cracks, and white heat where it curves most. */
import {
  abs,
  cos,
  exp,
  float,
  instanceIndex,
  int,
  mix,
  mx_fractal_noise_float,
  normalize,
  positionGeometry,
  sin,
  smoothstep,
  transformNormalToView,
  uniform,
  varying,
  vec3,
} from 'three/tsl';
import { InstancedMesh, MeshPhysicalNodeMaterial, Scene, Vector4 } from 'three/webgpu';
import { grid } from '../../engines/arcs';
import { glow } from '../../engines/heat';
import { type Float, type Int, vectors } from '../../engines/nodes';
import { drawn, type Frame, type Law, POINTS, shape } from './model';

const PIECES = 6;

export function look() {
  const scene = new Scene();
  const store = () => Array.from({ length: PIECES * POINTS }, () => new Vector4());
  /** Along, outwards, curvature; and the normal. */
  const [places, normals] = [store(), store()];
  const [place, normal] = [vectors(places), vectors(normals)];
  /** The light of a cut that has just been made. */
  const flash = uniform(0);

  const index = int(instanceIndex)
    .mul(POINTS)
    .add(int((positionGeometry.x as unknown as Float).mul(POINTS - 1).add(0.5))) as unknown as Int;
  const turn = positionGeometry.y as unknown as Float;
  const at = place(index).toVar();
  const out = normal(index).toVar();
  const material = new MeshPhysicalNodeMaterial({
    metalness: 0.85,
    roughness: 0.42,
    clearcoat: 0.5,
    clearcoatRoughness: 0.22,
  });
  material.positionNode = vec3(at.x, at.y.mul(cos(turn)), at.y.mul(sin(turn)));
  material.normalNode = transformNormalToView(
    varying(normalize(vec3(out.x, out.y.mul(cos(turn)), out.y.mul(sin(turn))))),
  );

  // The crust belongs to the metal and shrinks with it.
  const s = varying(positionGeometry.x as unknown as Float) as unknown as Float;
  const around = varying(turn) as unknown as Float;
  const which = varying(float(instanceIndex)) as unknown as Float;
  const mark = vec3(s.mul(9).add(which.mul(17)), cos(around).mul(1.5), sin(around).mul(1.5));
  const rough = mx_fractal_noise_float(mark.mul(1.3), 5, 2.2, 0.55).toVar();
  const cracks = exp(
    abs(mx_fractal_noise_float(mark.mul(0.9).add(7), 4, 2.1, 0.5)).mul(-17),
  ).toVar();
  const curved = varying(at.z) as unknown as Float;
  // Thousands of kelvin: 1 for a ball of the first size, and 2 more for each time as curved.
  const heat = smoothstep(1, 30, curved).mul(4.6).add(1.72).toVar();
  const open = smoothstep(1.9, 3.7, heat.add(rough.mul(1.2)));
  const share = mix(cracks.mul(0.9), 1, open).toVar();
  const light = glow(heat.add(share.mul(0.9)).add(flash.mul(smoothstep(9, 30, curved)).mul(2.5)));
  material.colorNode = mix(vec3(0.13, 0.12, 0.13), vec3(0.3, 0.13, 0.06), rough.mul(0.5).add(0.5));
  material.roughnessNode = rough.mul(0.25).add(0.45);
  // As a camera would see it, that has got used to the dark.
  material.emissiveNode = light
    .mul(share)
    .mul(float(120).div(heat.mul(heat).mul(heat).add(1)))
    .min(vec3(6, 6, 6));

  const mesh = new InstancedMesh(grid(POINTS - 1, 96), material, PIECES);
  mesh.frustumCulled = false;
  scene.add(mesh);

  /** With the light of a fresh cut, from 0 to 1, and at this scale. */
  function show(law: Law, frame: Frame, fresh: number, wide: number) {
    const pieces = frame.pieces.slice(0, PIECES);
    pieces.forEach((piece, k) => {
      const points = law === 'mean' ? piece : drawn(piece);
      shape(points).forEach(({ curvature, normal: n }, i) => {
        places[k * POINTS + i].set(points[i][0], points[i][1], curvature, 0);
        normals[k * POINTS + i].set(n[0], n[1], 0, 0);
      });
    });
    mesh.count = pieces.length;
    mesh.scale.setScalar(wide);
    mesh.visible = pieces.length > 0;
    flash.value = fresh;
  }
  return { scene, show };
}
