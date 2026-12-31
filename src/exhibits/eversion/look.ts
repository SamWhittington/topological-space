/** The surface as enamel, gold on one side and blue on the other. */
import {
  abs,
  cross,
  float,
  frontFacing,
  mix,
  normalize,
  positionGeometry,
  positionLocal,
  select,
  sin,
  smoothstep,
  transformNormalToView,
  uniform,
  varying,
  vec3,
} from 'three/tsl';
import { DoubleSide, Mesh, MeshPhysicalNodeMaterial, Scene } from 'three/webgpu';
import type { Float, Vec3 } from '../../engines/nodes';
import { moving, sphere } from './surface';

export function look() {
  const { at: point, set } = moving();
  /** How far the two sides are one, as on Boy's surface; how much is cut away from the front; and whether only ribbons are left. */
  const both = uniform(0);
  const cut = uniform(0);
  const ribbons = uniform(0);

  const scene = new Scene();
  const material = new MeshPhysicalNodeMaterial({
    side: DoubleSide,
    roughness: 0.24,
    metalness: 0.42,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    alphaTest: 0.5,
  });
  const [latitude, longitude] = [positionGeometry.x, positionGeometry.y] as unknown as [
    Float,
    Float,
  ];
  const h = 0.004;
  const at = point(latitude, longitude);
  const beside = point(latitude, longitude.add(h));
  // Near the poles steps are taken away from them.
  const way = select(latitude.greaterThan(0), -h, h);
  const above = point(latitude.add(way), longitude);
  material.positionNode = at.xzy;
  // The projection swaps two axes, and with them the sense of the normal.
  const across = cross(above.sub(at).div(way).xzy, beside.sub(at).xzy);
  material.normalNode = transformNormalToView(normalize(varying(normalize(across)))).mul(
    select(frontFacing, 1, -1),
  );

  const lines = varying(longitude) as unknown as Float;
  const rows = varying(latitude) as unknown as Float;
  const engraved = (x: Float, count: number) => {
    const wave = abs(
      x
        .mul(count / Math.PI)
        .fract()
        .sub(0.5),
    );
    return smoothstep(0.47, 0.492, wave);
  };
  const grooves = engraved(lines, 12).max(engraved(rows.add(Math.PI / 24), 12));
  const gold = mix(vec3(1, 0.42, 0.05), vec3(1, 0.6, 0.14), sin(rows.mul(3)).mul(0.5).add(0.5));
  const blue = mix(
    vec3(0.02, 0.13, 0.42),
    vec3(0.03, 0.34, 0.6),
    sin(rows.mul(3)).mul(0.5).add(0.5),
  );
  const one = mix(vec3(0.42, 0.2, 0.62), vec3(0.62, 0.34, 0.5), sin(rows.mul(3)).mul(0.5).add(0.5));
  material.colorNode = mix(select(frontFacing, gold, blue), one, both).mul(
    grooves.mul(-0.55).add(1),
  );
  // Metal is dark where the room is: a little light of its own keeps the colour.
  material.emissiveNode = mix(select(frontFacing, gold, blue), one, both).mul(0.1);
  const band = smoothstep(
    0.24,
    0.26,
    abs(
      lines
        .mul(8 / Math.PI)
        .fract()
        .sub(0.5),
    ),
  );
  const gap = select(ribbons.greaterThan(0.5), band, 1);
  const open = select(
    (positionLocal as unknown as Vec3).z.greaterThan(float(1.02).sub(cut.mul(2.04))),
    0,
    1,
  );
  material.opacityNode = gap.mul(open);

  const mesh = new Mesh(sphere(420, 480), material);
  mesh.frustumCulled = false;
  scene.add(mesh);

  return { scene, set, cut, ribbons, both };
}
