import { studio } from '../../engines/studio';
import type { Scene } from '../../shell/Canvas';
import { look } from './look';
import { DEEPEST, type Facet, facets } from './model';

export interface View {
  /** From 0, the associahedron, to 1, the cosmohedron cut as deep as it can be. */
  cut: number;
  /** The number of the facet that is pointed out, or -1. */
  facet: number;
  runs: boolean;
}

/** Seconds from one end to the other, and of rest there. */
const LENGTH = 9;
const REST = 2;
const REPORT = 0.1;

export async function enter(
  host: HTMLElement,
  view: View,
  tell: (news: { cut?: number; facet?: number }) => void,
): Promise<Scene<View>> {
  const { scene, cut, chosen } = look();
  let depth = view.cut;
  let [way, rest, told] = [1, REST, 0];
  let now: Facet[] = [];
  const show = () => {
    now = facets(DEEPEST * depth);
    cut(now);
    chosen.value = view.facet;
  };
  show();
  const easel = await studio(host, {
    scene,
    from: [-3.1, 2.1, 5.4],
    at: [-0.25, -0.3, 0],
    field: 36,
    reach: [3.2, 14],
    glow: 0.2,
    turns: true,
    advance(seconds) {
      if (view.runs) {
        if ((rest -= seconds) < 0) {
          depth += (way * seconds) / LENGTH;
          if (depth <= 0 || depth >= 1) {
            depth = Math.min(1, Math.max(0, depth));
            [way, rest] = [-way, REST];
          }
        }
        if ((told += seconds) > REPORT) {
          told = 0;
          tell({ cut: depth });
        }
        show();
      }
      return view.runs;
    },
    tap({ origin, direction }) {
      // Entering a convex body is the last of the planes that the ray crosses inwards.
      let [enters, leaves, first] = [-Infinity, Infinity, -1];
      now.forEach(({ n, b }, i) => {
        const height = n[0] * origin.x + n[1] * origin.y + n[2] * origin.z + b;
        const climb = n[0] * direction.x + n[1] * direction.y + n[2] * direction.z;
        const t = -height / climb;
        if (climb > 0 && t > enters) [enters, first] = [t, i];
        if (climb < 0) leaves = Math.min(leaves, t);
      });
      tell({ facet: enters < leaves && first !== view.facet ? first : -1 });
    },
  });
  easel.wake();
  return {
    set(next) {
      if (!next.runs || !view.runs) depth = next.cut;
      view = next;
      show();
      easel.wake();
    },
    dispose: () => easel.dispose(),
  };
}
