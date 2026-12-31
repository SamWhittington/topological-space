/** The sky of the figure-eight knot, coloured by how far each line of sight climbs through the fibres. */
import { exp, float, log, mix, select, smoothstep, uniform, vec3 } from 'three/tsl';
import { march } from '../../engines/cells';
import type { Float, Int, Vec3 } from '../../engines/nodes';
import { TetrahedraRoom } from '../../engines/rooms';
import { type Sight, view } from '../../engines/view';
import type { Tetrahedron } from '../../maths/tetrahedra';

/** How far one can look. By then the finest folds are smaller than a pixel. */
export const FAR = 9;

/**
 * Gold above, blue below, darkest where the two meet, which is where the curve runs. Great heights go on
 * to cream, and great depths to violet.
 */
function paint(height: Float): Vec3 {
  const size = height.abs().toVar();
  const level = float(1)
    .sub(exp(size.mul(-0.42)))
    .toVar();
  const far = smoothstep(1.6, 4.2, log(size.add(1))).toVar();
  const up = mix(
    mix(vec3(0.13, 0.022, 0.003), vec3(1.2, 0.5, 0.08), level.mul(level)),
    vec3(1.5, 1.2, 0.85),
    far,
  );
  const down = mix(
    mix(vec3(0.003, 0.012, 0.075), vec3(0.04, 0.38, 1), level.mul(level)),
    vec3(0.36, 0.2, 0.95),
    far,
  );
  return select(height.greaterThan(0), up, down).mul(smoothstep(0, 0.6, size).mul(0.8).add(0.2));
}

/** Follows a ray through the walls, and adds up how far it climbs. */
export function climbing(both: Tetrahedron[]) {
  const room = new TetrahedraRoom();
  room.set(both);
  return (start: Int, ray: Sight, sight: Float, height: Float): void => {
    const here = room.enter(start);
    march({
      ...ray,
      room: here,
      far: FAR,
      steps: 170,
      wall(face, { distance }) {
        // Up and down take turns; what is only just in sight counts in part.
        const sign = float(1).sub(float(here.now.add(face).mod(2)).mul(2));
        height.addAssign(sign.mul(0.5).mul(smoothstep(0, 0.35, sight.sub(distance))));
      },
      meet() {},
    });
  };
}

export function look(both: Tetrahedron[]) {
  const { uniforms, picture } = view(0.75);
  const follow = climbing(both);
  const start = uniform(0, 'int');
  /** How high you are yourself, so that the picture does not jump when you pass a wall. */
  const base = uniform(0);
  const sight = uniform(1);

  const colour = picture(vec3(0, 0, 0), (ray, film) => {
    const height = float(base).toVar();
    follow(start, ray, sight, height);
    film.cover(paint(height), float(1));
  });
  return { colour, uniforms, start, base, sight };
}
