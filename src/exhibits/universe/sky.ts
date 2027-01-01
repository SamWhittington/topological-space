/** What you see from inside a closed universe: beams, a lamp in every cell, and yourself. */
import { exp, float, If, int, max, pow, smoothstep, sqrt, uniform, vec3 } from 'three/tsl';
import { Matrix4, Vector4 } from 'three/webgpu';
import { BEAM, BODY, LAMP, march, type Meeting } from '../../engines/cells';
import { cellRoom } from '../../engines/rooms';
import {
  arc,
  type Float,
  form,
  fromOrigin,
  gathered,
  gradient,
  matrices,
  type Vec3,
  type Vec4,
  vectors,
  rimOf,
} from '../../engines/nodes';
import { view } from '../../engines/view';
import { type Cell, pairs } from '../../maths/cell';
import { apply, invert, ORIGIN, sn, type Vec } from '../../maths/geometry';
import { crafts, paint } from './craft';
import { MOST_CRAFTS, type Sizes } from './model';

/** Lamp, metal, and what distance fades into, for each curvature. */
const PALETTE = {
  '-1': { lamp: vec3(1, 0.74, 0.42), metal: vec3(1, 0.6, 0.26), deep: vec3(0.006, 0.02, 0.05) },
  '0': { lamp: vec3(0.86, 0.92, 1), metal: vec3(0.72, 0.8, 0.95), deep: vec3(0.012, 0.014, 0.05) },
  '1': { lamp: vec3(1, 0.7, 0.6), metal: vec3(1, 0.56, 0.42), deep: vec3(0.04, 0.008, 0.045) },
};

/** A colour of the wheel, in linear light. */
const hue = (turn: number): Vec => {
  const part = (shift: number) => (0.5 + 0.5 * Math.cos(2 * Math.PI * (turn + shift))) ** 2 * 0.7;
  return [part(0), part(1 / 3), part(2 / 3), 0];
};

export function sky(cell: Cell, sizes: Sizes) {
  const { k, faces, inradius } = cell;
  const palette = PALETTE[k];
  const { uniforms: eye, picture } = view(0.7);
  const uniforms = {
    ...eye,
    /** The crafts that reach into the cell: maps to their own frames, and their places. */
    crafts: Array.from({ length: MOST_CRAFTS }, () => new Matrix4()),
    places: Array.from({ length: MOST_CRAFTS }, () => new Vector4(...ORIGIN)),
    count: uniform(1, 'int'),
    /** How far you can see. */
    sight: uniform(1),
    /** How clearly the glued walls show. */
    walls: uniform(0),
  };
  const frames = matrices(uniforms.crafts);
  const places = vectors(uniforms.places);
  const lamps = vectors([ORIGIN, ...faces.map((f) => apply(invert(k, f.glue), ORIGIN))]);

  const planes = vectors(faces.map((f) => f.plane));
  const panes = vectors(pairs(cell).map((pair, _, all) => hue(pair / (Math.max(...all) + 1))));

  const haze = (distance: Float) => exp(distance.mul(-sizes.haze));
  const seen = (distance: Float) => smoothstep(0, inradius * 0.25, uniforms.sight.sub(distance));

  /** Light on a surface, from the lamp of this cell and those behind the two nearest walls. */
  const illuminate = ({ at, along, normal, walls }: Meeting, colour: Vec3, polish: number) => {
    const mirror = along.sub(normal.mul(form(k, along, normal).mul(2))).toVar();
    const [own, left, right] = [int(0), walls[0].add(1), walls[1].add(1)].map((i) => {
      const source = lamps(i).toVar();
      const c = (k ? form(k, at, source).mul(k) : float(1)).toVar();
      const way = source.sub(at.mul(c)).toVar();
      const square = max(form(k, way, way), 1e-6).toVar();
      const far = sqrt(square).toVar();
      way.divAssign(far);
      const shine = pow(max(form(k, mirror, way), 0), 32).mul(polish);
      return max(form(k, normal, way), 0)
        .add(shine)

        .div(square);
    });
    return colour.mul(palette.lamp).mul(own.add(left).add(right).mul(sizes.power));
  };

  const colour = picture(palette.deep, (sight, film) =>
    march({
      ...sight,
      room: cellRoom(cell),
      lamp: sn(k, sizes.lamp),
      beam: sn(k, sizes.beam),
      far: sizes.far,
      steps: sizes.steps,
      bodies(p, d, distance, found) {
        // Your nearest copy is as far as the walls or farther, and you do not see your own craft.
        If(distance.add(sizes.craft * 3).greaterThan(inradius), () => {
          crafts(k, sizes.craft, frames, places, uniforms.count, p, d, found);
        });
      },
      stretch(p, d, T, distance) {
        // The glow of the lamp in the haze.
        const glow = gathered(fromOrigin(p, d), T);
        const middle = distance.add(arc(k, T).mul(0.5)).toVar();
        film.glow(palette.lamp.mul(glow.mul(haze(middle)).mul(seen(middle)).mul(sizes.glow)));
      },
      wall(face, { at, along, distance }) {
        // Panes of coloured glass, of which the two that are glued share a colour. Glass shows more
        // aslant, and panes farther off show less, or their colours would mix to mud.
        const facing = form(k, along, gradient(k, planes(face), at)).abs();
        const cover = rimOf(facing, 2)
          .mul(0.35)
          .add(0.28)
          .mul(exp(distance.mul(-0.55 / inradius)))
          .mul(uniforms.walls)
          .toVar();
        const light = panes(face).xyz.mul(seen(distance)).mul(haze(distance));
        film.cover(light, cover);
      },
      meet(meeting, stop) {
        const { kind, at, along, normal, distance, cover } = meeting;
        const light = vec3(0, 0, 0).toVar();
        If(kind.equal(LAMP), () => {
          const facing = form(k, along, normal);
          light.assign(palette.lamp.mul(facing.mul(facing).mul(9).add(1.5)));
        });
        If(kind.equal(BEAM), () => {
          light.assign(illuminate(meeting, palette.metal, 6));
        });
        If(kind.equal(BODY), () => {
          const local = frames(int(0)).mul(at) as unknown as Vec4;
          const skin = paint(local.xyz.div(local.w).div(sizes.craft)).toVar();
          light.assign(illuminate(meeting, skin, 3).add(skin.mul(0.12)));
        });
        const clear = haze(distance).toVar();
        film.cover(
          light.mul(seen(distance)).mul(clear).add(palette.deep.mul(clear.oneMinus())),
          cover,
        );
        If(film.open.lessThan(0.02), () => {
          stop();
        });
      },
    }),
  );
  return { colour, uniforms };
}
