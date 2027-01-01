/**
 * The last step. What is left out in the picture is one circle, by which all of it is to be multiplied. A solid
 * torus is taken out and put back turned: threads show where the circles go that lay along it and round it.
 */
import {
  abs,
  cameraPosition,
  cos,
  cross,
  dot,
  float,
  instanceIndex,
  mix,
  normalize,
  normalWorld,
  positionGeometry,
  positionWorld,
  pow,
  sin,
  transformNormalToView,
  uniform,
  varying,
  vec2,
  vec3,
} from 'three/tsl';
import {
  AdditiveBlending,
  Group,
  InstancedMesh,
  Mesh,
  MeshBasicNodeMaterial,
  MeshPhysicalNodeMaterial,
  TorusGeometry,
  Vector2,
} from 'three/webgpu';
import { grid } from '../../engines/arcs';
import { type Float, type Vec3, rimOf } from '../../engines/nodes';
import { turned } from './model';

const [LARGE, SMALL] = [1, 0.56];
/** Shells inside the torus, and threads of either kind on each. */
const SHELLS = 3;
const EACH = 4;

export function torus() {
  const group = new Group();
  /** Where the circles along and round the torus go. */
  const ways = [uniform(new Vector2(1, 0)), uniform(new Vector2(0, 1))];
  /** Whether the threads are open, and how far the torus is turned. */
  const [open, done] = [uniform(0), uniform(0)];

  const about = (along: Float, round: Float, r: Float): Vec3 => {
    const [x, y] = [along.mul(2 * Math.PI), round.mul(2 * Math.PI)];
    const far = r.mul(cos(y)).add(LARGE);
    return vec3(far.mul(cos(x)), r.mul(sin(y)), far.mul(sin(x)));
  };
  const LIGHT = [vec3(1, 0.5, 0.12), vec3(0.16, 0.6, 1)];
  ways.forEach((way, kind) => {
    const i = float(instanceIndex);
    const shell = i.div(EACH).floor();
    const r = shell
      .add(1)
      .mul(SMALL / (SHELLS + 0.35))
      .toVar();
    // Each begins elsewhere, so that no two lie on one another when all are closed.
    const own = i
      .mod(EACH)
      .add(shell.mul(0.37))
      .add(kind * 0.5)
      .div(EACH)
      .toVar();
    const start = kind ? vec2(own, 0.1) : vec2(0.05, own);
    const s = positionGeometry.x as unknown as Float;
    const turn = positionGeometry.y as unknown as Float;
    const at = (t: Float) => about(start.x.add(way.x.mul(t)), start.y.add(way.y.mul(t)), r);
    const here = at(s).toVar();
    const along = normalize(at(s.add(0.002)).sub(at(s.sub(0.002))));
    const side = normalize(cross(along, normalize(vec3(0.31, 0.93, 0.2))));
    const out = side
      .mul(cos(turn))
      .add(cross(along, side).mul(sin(turn)))
      .toVar();
    const material = new MeshPhysicalNodeMaterial({
      metalness: 0.7,
      roughness: 0.25,
      clearcoat: 0.5,
    });
    material.positionNode = here.add(out.mul(0.013));
    material.normalNode = normalize(varying(transformNormalToView(out)));
    // While the threads are open their ends shine.
    const end = pow(abs((varying(s) as unknown as Float).mul(2).sub(1)), 60).mul(open);
    material.colorNode = LIGHT[kind].mul(0.75);
    material.emissiveNode = mix(LIGHT[kind].mul(0.32), vec3(3, 2.8, 2.4), end);
    const mesh = new InstancedMesh(grid(220, 10), material, SHELLS * EACH);
    mesh.frustumCulled = false;
    group.add(mesh);
  });

  const heart = new MeshBasicNodeMaterial();
  heart.colorNode = mix(vec3(0.5, 0.5, 0.6), vec3(3, 0.5, 0.25), open.oneMinus().mul(done));
  group.add(new Mesh(new TorusGeometry(LARGE, 0.012, 12, 200).rotateX(Math.PI / 2), heart));

  const glass = new MeshBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });
  const facing = abs(dot(normalWorld, normalize(cameraPosition.sub(positionWorld)))).clamp(0, 1);
  glass.colorNode = vec3(0.25, 0.42, 0.85).mul(rimOf(facing, 2.6).mul(0.6).add(0.02));
  group.add(new Mesh(new TorusGeometry(LARGE, SMALL, 64, 200).rotateX(Math.PI / 2), glass));

  function set(share: number) {
    const [[a, b], [c, d]] = turned(share);
    ways[0].value.set(a, c);
    ways[1].value.set(b, d);
    open.value = Math.min(1, 25 * share * (1 - share));
    done.value = share;
  }
  return { group, set };
}
