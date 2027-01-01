import { float, smoothstep, uniform, uv, vec3 } from 'three/tsl';
import {
  AdditiveBlending,
  BoxGeometry,
  DoubleSide,
  Mesh,
  MeshBasicNodeMaterial,
  PlaneGeometry,
  type Ray,
  Scene as Space,
  SphereGeometry,
  Vector3,
} from 'three/webgpu';
import { type Label, Labels } from '../../engines/labels';
import { studio } from '../../engines/studio';
import { swarm, type Triple } from '../../engines/swarm';
import type { Scene } from '../../shell/Canvas';
import { type Hit, hits, LARGEST, quality, triples } from './model';

export interface View {
  /** The exponent of the bound, above one. */
  extra: number;
  /** The triple that is pointed out, by a and c. */
  a: number;
  c: number;
}

/** All triples up to here are drawn, and beyond it only those that lie above the first plane. */
const SMALL = 130;
/** Of a power of ten in the picture, and where 1 and 1 stands. */
const TEN = 0.62;
const [LEFT, FLOOR] = [-1.9, -1.35];
const DIM: Triple = [0.26, 0.34, 0.55];
const GOLD: Triple = [1, 0.5, 0.1];
const WHITE: Triple = [1, 0.95, 0.85];
const LOW: Triple = [0.2, 0.42, 0.95];

const spot = ({ a, c, radical }: Hit): Triple => [
  LEFT + TEN * Math.log10(radical),
  FLOOR + TEN * Math.log10(c),
  // From equal parts in front to a = 1 at the back.
  0.9 - (1.8 * Math.log(c / (2 * a))) / Math.log(LARGEST / 2),
];

export async function enter(
  host: HTMLElement,
  view: View,
  tapped: (hit: Hit) => void,
): Promise<Scene<View>> {
  const scene = new Space();
  const high = hits(LARGEST);
  const all = [...high, ...triples(SMALL).filter((t) => t.radical >= t.c)];
  const beads = swarm(new SphereGeometry(1, 12, 8), all.length, true);
  const rods = swarm(new BoxGeometry(1, 1, 1), 4, true);

  // The plane c = radical^(1 + extra): of glass, with lines.
  const pane = new MeshBasicNodeMaterial({
    side: DoubleSide,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });
  const light = uniform(1);
  const line = (x: ReturnType<typeof uv>['x']) =>
    smoothstep(0.03, 0.005, float(0.5).sub(x.mul(9).fract().sub(0.5).abs()));
  pane.colorNode = vec3(0.16, 0.4, 0.95).mul(
    line(uv().x).max(line(uv().y)).mul(0.16).add(0.05).mul(light),
  );
  const sheet = new Mesh(new PlaneGeometry(1, 1), pane);
  sheet.frustumCulled = false;
  scene.add(beads.mesh, rods.mesh, sheet);
  const labels = new Labels(host);

  function show() {
    const { extra, a, c } = view;
    all.forEach((t, i) => {
      const q = t.radical > 1 ? quality(t) : 0;
      const above = q > 1 + extra;
      const chosen = t.a === a && t.c === c;
      const size = chosen ? 0.05 : above ? 0.016 + 0.05 * Math.min(0.5, q - 1) : 0.0085;
      const colour = chosen ? WHITE : above ? GOLD : t.radical < t.c ? LOW : DIM;
      beads.put(i, spot(t), [size, size, size], colour, chosen ? 2.2 : above ? 1.3 : 0.45);
    });
    beads.keep(all.length);

    // The line goes through the corner and rises by 1 + extra; the sheet ends at the top of the picture.
    const top = 5.3 * TEN;
    const wide = top / (1 + extra);
    sheet.scale.set(Math.hypot(wide, top), 2.1, 1);
    sheet.position.set(LEFT + wide / 2, FLOOR + top / 2, 0);
    // First into the level of the floor, then up along the slope.
    sheet.rotation.set(0, 0, 0);
    sheet.rotateZ(Math.atan2(top, wide));
    sheet.rotateX(Math.PI / 2);

    const axis: Triple = [0.4, 0.5, 0.75];
    rods.put(0, [LEFT + 3.5 * TEN, FLOOR, 1.05], [7 * TEN, 0.008, 0.008], axis, 0.5);
    rods.put(1, [LEFT, FLOOR + 2.65 * TEN, 1.05], [0.008, 5.3 * TEN, 0.008], axis, 0.5);
    rods.keep(2);
    const words: Label[] = [];
    for (let k = 1; k <= 7; k++)
      words.push({
        text: `10${'⁰¹²³⁴⁵⁶⁷'[k]}`,
        at: [LEFT + k * TEN, FLOOR - 0.12, 1.05],
        colour: '#5b6478',
      });
    for (let k = 1; k <= 5; k++)
      words.push({
        text: `10${'⁰¹²³⁴⁵'[k]}`,
        at: [LEFT - 0.17, FLOOR + k * TEN, 1.05],
        colour: '#5b6478',
      });
    words.push(
      {
        text: 'product of the primes',
        at: [LEFT + 4.6 * TEN, FLOOR - 0.34, 1.05],
        colour: '#8f98ab',
      },
      { text: 'c', at: [LEFT - 0.05, FLOOR + 5.45 * TEN, 1.05], colour: '#8f98ab' },
    );
    const now = all.find((t) => t.a === a && t.c === c);
    if (now) {
      const [x, y, z] = spot(now);
      words.push({ text: `${now.a} + ${now.c - now.a} = ${now.c}`, at: [x, y + 0.16, z] });
    }
    labels.set(words);
  }
  show();

  const easel = await studio(host, {
    scene,
    from: [-1.5, 1.35, 6.9],
    at: [0.62, -0.3, 0],
    field: 36,
    reach: [1.5, 14],
    glow: 0.3,
    labels,
    advance: (seconds) => [beads, rods].map((s) => s.advance(seconds)).some(Boolean),
    tap(ray: Ray) {
      const near = (t: Hit) => ray.distanceToPoint(new Vector3(...spot(t)));
      const best = all.reduce((x, t) => (near(t) < near(x) ? t : x));
      if (near(best) < 0.08) tapped(best);
    },
  });
  easel.wake();
  return {
    set(next) {
      view = next;
      show();
      easel.wake();
    },
    dispose: () => easel.dispose(),
  };
}
