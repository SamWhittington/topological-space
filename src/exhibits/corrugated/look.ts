/** The square as satin with two sides, and on it the straight lines that it had when it lay flat. */
import {
  abs,
  dot,
  float,
  fwidth,
  mix,
  normalize,
  positionGeometry,
  positionView,
  pow,
  smoothstep,
  step,
  transformNormalToView,
  uniform,
  varying,
  vec2,
  vec3,
} from 'three/tsl';
import { DoubleSide, Mesh, MeshPhysicalNodeMaterial, type Node, Scene } from 'three/webgpu';
import { grid } from '../../engines/arcs';
import type { Float } from '../../engines/nodes';
import { WAVES } from './model';
import { waves } from './waves';

type Vec2 = Node<'vec2'>;
/** Of the picture, and how many lines cross the square either way. */
const SCALE = 8.6;
const LINES = 12;

export function look() {
  const scene = new Scene();
  const shares = WAVES.map(() => uniform(0));
  const { surface, normals } = waves(shares as unknown as Float[]);
  const material = new MeshPhysicalNodeMaterial({
    side: DoubleSide,
    metalness: 0.55,
    clearcoat: 0.25,
  });
  const square = vec2(positionGeometry.x, positionGeometry.y.div(2 * Math.PI)) as unknown as Vec2;
  material.positionNode = surface(square);

  const p = varying(square) as unknown as Vec2;
  // Waves finer than a pixel are not drawn; they only make the satin duller.
  const { line, count } = WAVES[2];
  const fine = smoothstep(
    0.45,
    0.12,
    fwidth(p.x.mul(line[0]).add(p.y.mul(line[1])).mul(count) as unknown as Float),
  ).toVar();
  const eye = normalize(positionView.negate());
  const [smooth, waved] = normals(p, fine).map((n) => normalize(transformNormalToView(n)));
  // Which side is seen the shape decides; the finest waves are in the light alone.
  const towards = dot(smooth, eye).toVar();
  const seen = step(0, towards).mul(2).sub(1).toVar();
  const outwards = waved.mul(seen).toVar();
  material.normalNode = normalize(
    outwards.add(eye.mul(dot(outwards, eye).negate().max(0).add(0.02))),
  );
  material.roughnessNode = float(0.3).add(shares[2].mul(fine.oneMinus()).mul(0.16));

  const thread = (x: Float) => {
    const u = x.mul(LINES).toVar();
    const away = float(0.5).sub(abs(u.fract().sub(0.5)));
    return smoothstep(2, 0.5, away.div(fwidth(u).max(1e-6))).mul(smoothstep(0.6, 0.2, fwidth(u)));
  };
  const lines = thread(p.x as unknown as Float).max(thread(p.y as unknown as Float));
  const gold = mix(
    vec3(0.95, 0.52, 0.2),
    vec3(0.9, 0.34, 0.3),
    smoothstep(0.2, 0.8, abs(p.y.sub(0.5).mul(2))),
  );
  const side = mix(vec3(0.05, 0.3, 0.42), gold, step(0, towards));
  material.colorNode = mix(side, vec3(1, 0.95, 0.85), lines.mul(0.75));
  material.emissiveNode = side.mul(pow(abs(towards).oneMinus(), 3).mul(0.25)).add(lines.mul(0.05));

  const torus = new Mesh(grid(440, 820), material);
  torus.frustumCulled = false;
  torus.scale.setScalar(SCALE);
  torus.rotation.x = -Math.PI / 2;
  scene.add(torus);
  return {
    scene,
    set(steps: number) {
      shares.forEach((share, i) => (share.value = Math.min(1, Math.max(0, steps - i))));
    },
  };
}
