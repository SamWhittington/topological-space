/**
 * Two flows of round things, each given by a profile from pole to pole, which turned about an axis makes
 * a surface, or a 3-sphere drawn with one dimension left out.
 *
 * Mean curvature flow moves a surface inwards by the sum of its two curvatures; its profile holds points
 * (x, r). Ricci flow changes the metric ds^2 + r^2 (that of the 2-sphere) by
 *
 *     r_t = r_ss - (1 - r_s^2) / r,    (ds)_t = 2 (r_ss / r) ds,
 *
 * and its profile holds points (s, r), where s is the length from the first pole.
 */
export type Law = 'mean' | 'ricci';
export type Point = [along: number, r: number];

/** Points in a profile, and frames in a film. */
export const POINTS = 97;
const FRAMES = 360;
/** A neck thinner than this is cut. */
const NECK = 0.045;
/** A piece smaller than this is gone. */
const GONE = 0.045;
/** After so many steps the points are spread evenly again. */
const TIDY = 16;
/** No film takes more turns than this. */
const LONGEST = 6000;

const gap = (law: Law, a: Point, b: Point) =>
  law === 'mean' ? Math.hypot(b[0] - a[0], b[1] - a[1]) : b[0] - a[0];

/** The profile with its points spread evenly along it, on cubic curves through those before. */
export function even(law: Law, profile: Point[], count = POINTS): Point[] {
  const gone = [0];
  for (let i = 1; i < profile.length; i++)
    gone.push(gone[i - 1] + gap(law, profile[i - 1], profile[i]));
  const last = profile.length - 1;
  // Beyond a pole the profile goes on with r negative.
  const at = (i: number): Point => {
    if (i < 0)
      return law === 'mean'
        ? [profile[-i][0], -profile[-i][1]]
        : [2 * profile[0][0] - profile[-i][0], -profile[-i][1]];
    if (i > last) {
      const [x, r] = profile[2 * last - i];
      return law === 'mean' ? [x, -r] : [2 * profile[last][0] - x, -r];
    }
    return profile[i];
  };
  const length = (i: number) =>
    i < 0 ? -gone[-i] : i > last ? 2 * gone[last] - gone[2 * last - i] : gone[i];
  let k = 0;
  return Array.from({ length: count }, (_, j): Point => {
    if (j === 0 || j === count - 1) return [profile[j && last][0], 0];
    const s = (gone[last] * j) / (count - 1);
    while (k < last - 1 && gone[k + 1] < s) k++;
    // Lagrange's cubic through four points.
    const nodes = [k - 1, k, k + 1, k + 2];
    const weights = nodes.map((a) =>
      nodes.reduce((w, b) => (a === b ? w : (w * (s - length(b))) / (length(a) - length(b))), 1),
    );
    const sum = (c: 0 | 1) => nodes.reduce((total, a, i) => total + weights[i] * at(a)[c], 0);
    return [sum(0), Math.max(1e-4, sum(1))];
  });
}

/** Balls in a row, joined by necks of this radius: points (x, r). */
export function dumbbell(balls: number, neck: number): Point[] {
  const n = 1200;
  const half = balls * 0.62;
  const points = Array.from({ length: n + 1 }, (_, i): Point => {
    const x = -half * Math.cos((Math.PI * i) / n);
    const wave = 0.5 - 0.5 * Math.cos((2 * Math.PI * balls * (x + half)) / (2 * half));
    // Round at the ends, and wavy between.
    const end = 0.62 * Math.sqrt(Math.max(0, 1 - ((Math.abs(x) - (half - 0.62)) / 0.62) ** 2));
    return [x, Math.abs(x) > half - 0.62 ? end : neck + (0.62 - neck) * wave ** 0.8];
  });
  return even('mean', points);
}

/** The first and the second derivative at the middle one of three points that need not be evenly spaced. */
function slopes(h: number, k: number, a: number, b: number, c: number): [number, number] {
  return [
    (-k * k * a + (k * k - h * h) * b + h * h * c) / (h * k * (h + k)),
    (2 * (k * a - (h + k) * b + h * c)) / (h * k * (h + k)),
  ];
}

/** The time of a step that is small enough for the closest two points. Near its poles a 3-sphere needs a shorter one. */
export const pace = (law: Law, profile: Point[]) =>
  (law === 'mean' ? 0.2 : 0.09) *
  Math.min(...profile.slice(1).map((p, i) => gap(law, profile[i], p))) ** 2;

export function step(law: Law, profile: Point[], time: number): Point[] {
  const n = profile.length - 1;
  const gaps = profile.slice(1).map((p, i) => gap(law, profile[i], p));
  if (law === 'mean')
    return profile.map(([x, r], i): Point => {
      if (i === 0 || i === n) {
        // At a pole both curvatures are one.
        const beside = profile[i === 0 ? 1 : n - 1];
        return [x + (time * 4 * (beside[0] - x)) / gaps[i === 0 ? 0 : n - 1] ** 2, 0];
      }
      const [a, b] = [profile[i - 1], profile[i + 1]];
      const [xs, xss] = slopes(gaps[i - 1], gaps[i], a[0], x, b[0]);
      const [rs, rss] = slopes(gaps[i - 1], gaps[i], a[1], r, b[1]);
      const round = xs / r;
      return [x + time * (xss + round * rs), Math.max(1e-4, r + time * (rss - round * xs))];
    });

  // Ricci flow alone lets coordinates drift until it is no longer parabolic. As in DeTurck's trick they
  // are carried along: the points stay evenly spaced by length, while the profile moves past them.
  const length = profile[n][0] - profile[0][0];
  const h = length / n;
  const bend = profile.map(([, r], i): [number, number] =>
    i === 0 || i === n ? [i ? -1 : 1, 0] : slopes(h, h, profile[i - 1][1], r, profile[i + 1][1]),
  );
  const ratio = (i: number) => {
    const j = Math.min(n - 1, Math.max(1, i));
    return bend[j][1] / profile[j][1];
  };
  // How fast the length from the first pole changes.
  const drift = [0];
  for (let i = 1; i <= n; i++) drift.push(drift[i - 1] + h * (ratio(i - 1) + ratio(i)));
  const wide = (length + time * drift[n]) / n;
  // Its middle stays where it is.
  const begin = (profile[0][0] + profile[n][0] - n * wide) / 2;
  const next = profile.map(([, r], i): Point => {
    if (i === 0 || i === n) return [begin + i * wide, 0];
    const [first, second] = bend[i];
    const change = second - (1 - first * first) / r - first * (drift[i] - (i / n) * drift[n]);
    return [begin + i * wide, Math.max(1e-4, r + time * change)];
  });
  // At a pole the space is smooth: r = s + c s^3, with c from the second point.
  next[1][1] = wide + (next[2][1] - 2 * wide) / 8;
  next[n - 1][1] = wide + (next[n - 2][1] - 2 * wide) / 8;
  return next;
}

/** Where the thinnest neck is, or -1 where there is none. */
function neckOf(profile: Point[]): number {
  let thin = -1;
  for (let i = 6; i < profile.length - 6; i++) {
    const r = profile[i][1];
    const least = r <= profile[i - 1][1] && r <= profile[i + 1][1];
    if (least && (thin < 0 || r < profile[thin][1])) thin = i;
  }
  return thin;
}

/** Cut at its thinnest neck, if that is thin enough, with a round cap on either side. */
export function operate(law: Law, profile: Point[]): Point[][] {
  const thin = neckOf(profile);
  if (thin < 0 || profile[thin][1] >= NECK) return [profile];
  const side = (points: Point[], way: number): Point[] => {
    // Back from the neck to where it is wider, and from there a cap.
    const from = points.findIndex(([, r]) => r > 2 * NECK);
    if (from < 0) return [];
    const [x, r] = points[from];
    const cap = Array.from({ length: 14 }, (_, i): Point => {
      const angle = (Math.PI / 2) * (i / 14);
      return [
        x - way * r * (law === 'mean' ? Math.cos(angle) : Math.PI / 2 - angle),
        r * Math.sin(angle),
      ];
    });
    return [...cap, ...points.slice(from)];
  };
  const left = side(profile.slice(0, thin + 1).reverse(), -1).reverse();
  const right = side(profile.slice(thin), 1);
  return [left, right].filter((p) => p.length > 24).map((p) => even(law, p));
}

export interface Frame {
  time: number;
  pieces: Point[][];
}
export interface Film {
  frames: Frame[];
  /** The times at which a neck was cut. */
  cuts: number[];
  end: number;
}

/** The profile (s, r) of a surface with points (x, r). */
export function intrinsic(profile: Point[]): Point[] {
  let s = 0;
  const points = profile.map(([x, r], i): Point => {
    if (i) s += Math.hypot(x - profile[i - 1][0], r - profile[i - 1][1]);
    return [s, r];
  });
  return points.map(([a, r]) => [a - s / 2, r]);
}

/** The whole flow of a surface, from its start until the last piece is gone. */
export function film(law: Law, start: Point[]): Film {
  let pieces = [law === 'mean' ? start : intrinsic(start)];
  let time = 0;
  const [cuts, all]: [number[], Frame[]] = [[], [{ time: 0, pieces }]];
  while (pieces.length && all.length < LONGEST) {
    const span = Math.min(...pieces.map((p) => pace(law, p))) * TIDY * 0.7;
    pieces = pieces.flatMap((piece) => {
      let [now, left] = [piece, span];
      while (left > 0) {
        const went = Math.min(left, pace(law, now));
        now = step(law, now, went);
        left -= went;
        // A thin neck closes in no time: it is cut before it does.
        const thin = neckOf(now);
        if (thin > 0 && now[thin][1] < NECK) break;
      }
      if (Math.max(...now.map(([, r]) => r)) < GONE) return [];
      const parts = operate(law, even(law, now));
      if (parts.length > 1) cuts.push(time + span);
      return parts;
    });
    time += span;
    all.push({ time, pieces });
  }
  let at = 0;
  const frames = Array.from({ length: FRAMES }, (_, i) => {
    while (at < all.length - 1 && all[at].time < (time * i) / (FRAMES - 1)) at++;
    return all[at];
  });
  return { frames, cuts, end: time };
}

/** The points (x, r) that draw a profile (s, r), as far as a surface in space can have such a metric. */
export function drawn(profile: Point[]): Point[] {
  let x = 0;
  const points = profile.map(([s, r], i): Point => {
    if (i) x += Math.sqrt(Math.max(0, (s - profile[i - 1][0]) ** 2 - (r - profile[i - 1][1]) ** 2));
    return [x, r];
  });
  const middle = (profile[0][0] + profile[profile.length - 1][0]) / 2;
  return points.map(([a, r]) => [a - x / 2 + middle, r]);
}

/** The sum of the two curvatures of the surface at each point, and its normal (along, outwards). */
export function shape(points: Point[]): { curvature: number; normal: Point }[] {
  const n = points.length - 1;
  const found = points.map(([, r], i) => {
    const [a, b] = [points[Math.max(0, i - 1)], points[Math.min(n, i + 1)]];
    const size = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const [xs, rs] = [(b[0] - a[0]) / size, (b[1] - a[1]) / size];
    if (i === 0 || i === n) return { curvature: 0, normal: [i ? 1 : -1, 0] as Point };
    const turn =
      Math.atan2(points[i + 1][1] - r, points[i + 1][0] - points[i][0]) -
      Math.atan2(r - points[i - 1][1], points[i][0] - points[i - 1][0]);
    return { curvature: xs / r - (2 * turn) / size, normal: [-rs, xs] as Point };
  });
  found[0].curvature = found[1].curvature;
  found[n].curvature = found[n - 1].curvature;
  return found;
}
