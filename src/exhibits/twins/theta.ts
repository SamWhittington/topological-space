/** Jacobi's theta functions for the lattice of the twins, in the notation of Whittaker and Watson. */
import { type Complex, over, plus, times } from '../../maths/complex';

/** tau = 1/2 + i TALL. */
export const TALL = 0.3205128205;
const TERMS = 9;

/** e^(i pi tau (n + 1/2)^2), and the odd number that goes with it. */
const WEIGHTS = Array.from({ length: TERMS }, (_, n): [Complex, number] => {
  const square = (n + 0.5) ** 2;
  const size = 2 * Math.exp(-Math.PI * TALL * square);
  const turn = (Math.PI / 2) * square;
  return [[size * Math.cos(turn), size * Math.sin(turn)], 2 * n + 1];
});

/** The first or second function, or a derivative of it. */
export function theta(kind: 1 | 2, z: Complex, derivative = 0): Complex {
  // A derivative turns the phase of each wave forwards by a quarter.
  const lead = (kind === 1 ? -1 : 0) + derivative;
  return WEIGHTS.reduce<Complex>(
    (sum, [weight, m], n) => {
      const [x, y] = [m * z[0] + (lead * Math.PI) / 2, m * z[1]];
      const size = m ** derivative * (kind === 1 && n % 2 ? -1 : 1);
      const wave: Complex = [size * Math.cos(x) * Math.cosh(y), -size * Math.sin(x) * Math.sinh(y)];
      return plus(sum, times(weight, wave));
    },
    [0, 0],
  );
}
/** A ratio of values that is known to be real. */
export const ratio = (a: Complex, b: Complex) => over(a, b)[0];
