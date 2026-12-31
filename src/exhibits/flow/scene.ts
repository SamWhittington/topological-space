import { studio } from '../../engines/studio';
import type { Scene } from '../../shell/Canvas';
import { look } from './look';
import { dumbbell, type Film, film, type Law } from './model';

export interface View {
  law: Law;
  balls: number;
  neck: number;
  /** From 0 to 1 through the film. */
  time: number;
  runs: boolean;
}

/** Seconds for a film, and that it rests at the end. */
const LENGTH = 13;
const REST = 1.5;
const REPORT = 0.1;

export interface News {
  time: number;
  pieces: number;
  cuts: number;
}

const films = new Map<string, Film>();
/** The film for a shape, made once. */
function filmOf({ law, balls, neck }: View): Film {
  const key = `${law} ${balls} ${neck}`;
  const made = films.get(key) ?? film(law, dumbbell(balls, neck));
  if (films.size > 12) films.clear();
  films.set(key, made);
  return made;
}

export async function enter(
  host: HTMLElement,
  view: View,
  tell: (news: News) => void,
): Promise<Scene<View>> {
  const { scene, show } = look();
  let { time } = view;
  let [told, rest] = [0, 0];
  const put = () => {
    const { frames, cuts, end } = filmOf(view);
    const frame = frames[Math.round(time * (frames.length - 1))];
    const since = Math.min(
      ...cuts.map((cut) => (frame.time >= cut ? (frame.time - cut) / end : Infinity)),
    );
    show(view.law, frame, Math.exp(-since * 28), (2 / view.balls) ** 0.8);
    return {
      time,
      pieces: frame.pieces.length,
      cuts: cuts.filter((cut) => cut <= frame.time).length,
    };
  };
  tell(put());
  const easel = await studio(host, {
    scene,
    from: [0.9, 1, 3.4],
    field: 34,
    reach: [0.5, 9],
    glow: 0.5,
    turns: true,
    advance(seconds) {
      if (view.runs) {
        if (time >= 1) rest += seconds;
        else time = Math.min(1, time + seconds / LENGTH);
        if (rest > REST) [time, rest] = [0, 0];
        told += seconds;
        const news = put();
        if (told > REPORT) {
          told = 0;
          tell(news);
        }
      }
      return view.runs;
    },
  });
  easel.wake();
  return {
    set(next) {
      if (!next.runs || !view.runs) time = next.time;
      view = next;
      tell(put());
      easel.wake();
    },
    dispose: () => easel.dispose(),
  };
}
