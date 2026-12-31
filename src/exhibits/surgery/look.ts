/** What you see inside the figure-eight knot and its fillings: glowing tubes round the core, and silver beams. */
import { abs, dot, exp, float, If, max, min, pow, uniform, vec3, vec4 } from 'three/tsl';
import { Vector4 } from 'three/webgpu';
import { BEAM as BEAM_MET, type March, march, PILLAR } from '../../engines/cells';
import {
  type Float,
  form,
  gathered,
  gradient,
  type Int,
  type Square,
  type Vec4,
  vectors,
} from '../../engines/nodes';
import { TetrahedraRoom } from '../../engines/rooms';
import { view } from '../../engines/view';
import { SIDES } from '../../maths/tetrahedra';
import { BEAM, type Filled } from './model';

const EMBER = vec3(1, 0.3, 0.07);
const GOLD = vec3(1, 0.62, 0.22);
const SILVER = vec3(0.5, 0.72, 1);
const DEEP = vec3(0.006, 0.012, 0.045);
const FAR = 4.7;
const HAZE = 0.5;

/** What is round a ray: the walls, and the four tubes of its tetrahedron. */
interface Here {
  walls: (() => Vec4)[];
  /** Each by the square of sinh of the distance over that of the radius, and by its covector away from the core. */
  tubes(p: Vec4, d: Vec4, each: (square: Square, outwards: (x: Vec4) => Vec4) => void): void;
}

const haze = (distance: Float) => exp(distance.mul(-HAZE));

/** The way of light through a filled knot, whose shape may change from frame to frame. */
export function trace() {
  const room = new TetrahedraRoom();
  const ends = [0, 1].map(() => Array.from({ length: 8 }, () => new Vector4()));
  const [first, second] = ends.map((list) => vectors(list));
  /** 1 / sinh^2 of the radius of the tubes, and coth of it. */
  const thin = uniform(1);
  const finer = uniform(1);

  /** Follows a ray from the tetrahedron `start`; `watch` gets what is round it, wherever it is by then. */
  function through(
    start: Int,
    watch: (here: Here) => Omit<March, 'room' | 'beam' | 'steps' | 'pillars'>,
  ) {
    const here = room.enter(start);
    const tubes: Here['tubes'] = (p, d, each) =>
      SIDES.forEach((i) => {
        const [a, b] = [first, second].map((list) => list(here.now.mul(4).add(i)).toVar());
        const [ap, ad, bp, bd] = [dot(a, p), dot(a, d), dot(b, p), dot(b, d)].map((x) => x.toVar());
        const cross = ap.mul(bd).add(ad.mul(bp)).mul(0.5);
        const outwards = (x: Vec4) => a.mul(dot(b, x)).add(b.mul(dot(a, x)));
        each({ a: ap.mul(bp).sub(thin), b: cross, d: ad.mul(bd).add(thin) }, outwards);
      });
    march({
      ...watch({ walls: here.walls, tubes }),
      room: here,
      beam: Math.sinh(BEAM),
      steps: 80,
      pillars: (p, d, found) =>
        tubes(p, d, (square, outwards) => found(square, finer, (T) => outwards(p.add(d.mul(T))))),
    });
  }

  const set = ({ both, radius }: Filled) => {
    room.set(both);
    thin.value = Math.sinh(radius) ** -2;
    finer.value = 1 / Math.tanh(radius);
    both.forEach(({ tubes }, t) =>
      tubes.forEach(({ ends: [a, b] }, i) => {
        ends[0][4 * t + i].set(...a).multiplyScalar(thin.value);
        ends[1][4 * t + i].set(...b);
      }),
    );
  };
  return { through, set };
}
export function look() {
  const { uniforms, picture } = view(0.75);
  const { through, set } = trace();
  /** The tetrahedron that you are in. */
  const start = uniform(0, 'int');

  const colour = picture(DEEP, (sight, film) =>
    through(start, ({ walls, tubes }) => ({
      ...sight,
      far: FAR,
      stretch(p, d, T, distance) {
        const glow = float(0).toVar();
        tubes(p, d, (square) => glow.addAssign(gathered(square, T)));
        film.glow(EMBER.mul(glow).mul(haze(distance)).mul(0.035));
      },
      meet({ kind, at, along, normal, distance, cover }, stop) {
        const light = vec3(0, 0, 0).toVar();
        If(kind.equal(PILLAR), () => {
          // The walls of the tetrahedra cut the tube in triangles, with glowing seams.
          const seam = walls
            .map((wall) => abs(dot(wall(), at)))
            .reduce((least, height) => min(least, height))
            .toVar();
          const rim = pow(form(-1, along, normal).abs().oneMinus(), 3).mul(1.3);
          const heat = exp(seam.mul(-260))
            .mul(5)
            .add(exp(seam.mul(-38)).mul(0.5));
          light.assign(EMBER.mul(rim.add(0.05)).add(GOLD.mul(heat)));
        });
        If(kind.equal(BEAM_MET), () => {
          const mirror = along.sub(normal.mul(form(-1, along, normal).mul(2))).toVar();
          tubes(at, vec4(0, 0, 0, 0), (square, outwards) => {
            const towards = gradient(-1, outwards(at).negate(), at).toVar();
            const shine = pow(max(form(-1, mirror, towards), 0), 24).mul(5);
            const lit = max(form(-1, normal, towards), 0)
              .mul(0.8)
              .add(shine);
            light.addAssign(SILVER.mul(lit).div(max(square.a, 0.3)));
          });
          light.addAssign(SILVER.mul(0.1));
        });
        const clear = haze(distance).toVar();
        film.cover(light.mul(clear).add(DEEP.mul(clear.oneMinus())), cover);
        If(film.open.lessThan(0.02), () => {
          stop();
        });
      },
    })),
  );
  return { colour, uniforms, start, set };
}
