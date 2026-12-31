/** Round tubes through points that may move from picture to picture. */
import {
  clamp,
  cos,
  cross,
  float,
  instanceIndex,
  int,
  normalize,
  positionGeometry,
  sin,
  transformNormalToView,
  varying,
} from 'three/tsl';
import { InstancedMesh, type MeshStandardNodeMaterial, Vector3, Vector4 } from 'three/webgpu';
import { grid } from './arcs';
import { type Float, type Int, vectors } from './nodes';

/** So many tubes of so many points each. The radius may change along them, from 0 at the start to 1 at the end. */
export function threads(
  count: number,
  steps: number,
  radius: (s: Float) => Float,
  material: MeshStandardNodeMaterial,
  sides = 16,
) {
  const [places, sideways] = [0, 1].map(() =>
    Array.from({ length: count * steps }, () => new Vector4()),
  );
  const [place, side] = [vectors(places), vectors(sideways)];
  const s = positionGeometry.x as unknown as Float;
  const turn = positionGeometry.y as unknown as Float;
  const index = (by: number) =>
    int(instanceIndex)
      .mul(steps)
      .add(int(clamp(s.mul(steps - 1).add(0.5 + by), 0, steps - 1))) as unknown as Int;
  const along = normalize(place(index(1)).xyz.sub(place(index(-1)).xyz));
  const one = side(index(0)).xyz.toVar();
  const out = one
    .mul(cos(turn))
    .add(cross(along, one).mul(sin(turn)))
    .toVar();
  material.positionNode = place(index(0)).xyz.add(out.mul(radius(s)));
  material.normalNode = normalize(varying(transformNormalToView(out)));
  const mesh = new InstancedMesh(grid(steps - 1, sides), material, count);
  mesh.frustumCulled = false;

  const [way, normal] = [0, 1].map(() => new Vector3());
  /** Lays tube number i through its points. A direction across it is carried along without a twist. */
  function set(i: number, points: readonly (readonly [number, number, number])[]) {
    points.forEach((p, j) => {
      const [a, b] = [points[Math.max(0, j - 1)], points[Math.min(steps - 1, j + 1)]];
      way.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
      if (!j) normal.set(Math.abs(way.x) < 0.9 ? 1 : 0, Math.abs(way.x) < 0.9 ? 0 : 1, 0);
      normal.addScaledVector(way, -normal.dot(way)).normalize();
      places[i * steps + j].set(p[0], p[1], p[2], 0);
      sideways[i * steps + j].set(normal.x, normal.y, normal.z, 0);
    });
  }
  return {
    mesh,
    set,
    s: varying(s) as unknown as Float,
    /** The angle round the tube, against a direction that is carried along. */
    turn: varying(turn) as unknown as Float,
    /** The number of the tube. */
    which: varying(float(instanceIndex)) as unknown as Float,
  };
}
