/**
 * The sphere eversion of Adam and Witold Bednorz (arXiv:1711.10466), whose formulas are here divided
 * through by the powers of cos(latitude) that make them infinite at the poles.
 *
 * With n = 2 it has the fewest events that an eversion can have; with n = 3 it goes through Boy's
 * surface, covered twice.
 */
export interface Phase {
  /** From the halfway model, where it is 0, to either side. */
  t: number;
  q: number;
  /** The inversion that closes the surface at infinity. */
  alpha: number;
  beta: number;
  xi: number;
  /** From 1, where it is still wound up, to 0, where it is round. */
  lambda: number;
}

const OMEGA = 2;
const Q = 2 / 3;
/** Where each of the four stages ends, on the way from the halfway model to the sphere. */
const ENDS = [0.42, 0.6, 0.78, 1];
const FIRST_BETA = 1 / 25;

const smooth = (x: number) => x * x * (3 - 2 * x);

/** The phase at a time from -1, the sphere, by 0, halfway, to 1, the sphere inside out. */
export function phaseAt(time: number): Phase {
  const far = Math.min(1, Math.abs(time));
  const stage = (i: number) => {
    const start = i ? ENDS[i - 1] : 0;
    return Math.min(1, Math.max(0, (far - start) / (ENDS[i] - start)));
  };
  // The first stage goes at an even pace, or the halfway model would stand still.
  const close = smooth(stage(2));
  return {
    t: (Math.sign(time) * stage(0)) / Q,
    q: Q * smooth(stage(1)),
    alpha: (1 - close) ** 2,
    beta: FIRST_BETA + (1 - FIRST_BETA) * close,
    xi: 1 - close,
    lambda: 1 - smooth(stage(3)),
  };
}

export type Triple = [number, number, number];

/** Where a point of the sphere is, by its latitude from -pi/2 to pi/2 and its longitude. */
export function surface(n: number, phase: Phase, latitude: number, longitude: number): Triple {
  const { t, q, alpha, beta, xi, lambda } = phase;
  const kappa = (n - 1) / (2 * n);
  const [c, s] = [Math.cos(latitude), Math.sin(latitude)];
  const power = c ** n;
  const p = 1 - Math.abs(q * t);
  const [cos, sin] = [Math.cos(longitude), Math.sin(longitude)];
  if (lambda < 1) {
    // The last stage: the twist is taken out.
    const own = t * (1 - lambda + lambda * power);
    const x = own * cos - lambda * OMEGA * s * sin;
    const y = own * sin + lambda * OMEGA * s * cos;
    const square = x * x + y * y;
    const wound =
      OMEGA * s * (Math.sin(n * longitude) - q * t) * power -
      (t / n) * Math.cos(n * longitude) * power * power;
    const z = lambda * wound - (1 - lambda) * t * Math.abs(t) ** (2 * kappa) * s;
    const shrink = c * square ** (kappa - 1);
    return [x * shrink, y * shrink, -z / square];
  }
  const x = power * (t * cos + p * Math.sin((n - 1) * longitude)) - OMEGA * s * sin;
  const y = power * (t * sin + p * Math.cos((n - 1) * longitude)) + OMEGA * s * cos;
  const z =
    OMEGA * s * (Math.sin(n * longitude) - q * t) - (t / n) * Math.cos(n * longitude) * power;
  const square = x * x + y * y;
  const damp = xi * power * power + square;
  const height = (z * power) / damp;
  const gamma = 2 * Math.sqrt(alpha * beta);
  const swell = Math.exp(gamma * height);
  const below = alpha * c * c + beta * square * damp ** (-2 * kappa);
  const shrink = (damp ** -kappa * c * swell) / below;
  // Two differences of numbers that are nearly equal when gamma is small, each taken in a way that is not.
  const rise =
    Math.abs(gamma * height) < 1e-3 ? height * (1 + (gamma * height) / 2) : (swell - 1) / gamma;
  const lift = Math.sqrt(alpha / beta) * ((c * c * swell) / below - 1 / (alpha + beta));
  return [x * shrink, y * shrink, lift - rise];
}

/** The middle and the size of the surface at a time, so that the picture can hold it. */
export function frame(n: number, time: number): { middle: number; size: number } {
  const phase = phaseAt(time);
  let [low, high, wide] = [Infinity, -Infinity, 0];
  for (let i = 0; i <= 24; i++)
    for (let j = 0; j < 24; j++) {
      const [x, y, z] = surface(n, phase, (i / 24 - 0.5) * Math.PI * 0.999, (2 * Math.PI * j) / 24);
      [low, high, wide] = [Math.min(low, z), Math.max(high, z), Math.max(wide, Math.hypot(x, y))];
    }
  return { middle: (low + high) / 2, size: Math.max(wide, (high - low) / 2) };
}
