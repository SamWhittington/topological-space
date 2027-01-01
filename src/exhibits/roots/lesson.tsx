import type { Step } from '../../shell/Lesson';
import { degree, extra, type Sum, wronskian } from './model';
import type { Options } from './Roots';

const ONE = { kind: 'one', rings: false };

export function lesson({ kind, n, rings, sum }: Options & { sum: Sum }): Step<Options>[] {
  const [f, g] = sum.parts;
  return [
    {
      text: (
        <>
          <p>
            The next chapter asks how large the numbers in a sum can be if the primes in them have a
            small product. Polynomials behave much like whole numbers, and for them the same
            question has a short answer that we can prove to the end.
          </p>
          <p>
            A whole number is built from primes. A polynomial is built from its roots, which are
            points of the plane of complex numbers. A root that counts three times is a tower of
            three beads. Here <i>t</i>³ + (1 − <i>t</i>³) = 1, with the roots of the first part in
            orange and those of the second in red.
          </p>
        </>
      ),
      set: { ...ONE, n: 3 },
      papers: (
        <p>
          <i>f</i> + <i>g</i> = <i>h</i> in C[<i>t</i>], with no common root. Degree takes the place
          of the logarithm of the size, and distinct roots that of the primes.
        </p>
      ),
    },
    {
      text: (
        <p>
          Can a sum be long and have few roots? Count the towers, not the beads. A part has as many
          beads as its degree, the highest power of <i>t</i> in it. The rule: if the parts have no
          root in common and are not all plain numbers, then{' '}
          <b>the largest degree is less than the number of towers</b>. Here it is three, and there
          are four towers.
        </p>
      ),
      set: { ...ONE, n: 3 },
      task: {
        ask: 'Make the degree 5. How many towers are there now?',
        done: kind === 'one' && n === 5,
      },
      papers: (
        <p>
          The <b>Mason–Stothers theorem</b>: max(deg <i>f</i>, deg <i>g</i>, deg <i>h</i>) ≤{' '}
          <i>s</i> − 1, where <i>s</i> is the number of distinct roots of <i>fgh</i>, unless all
          three are constant.
        </p>
      ),
    },
    {
      text: (
        <p>
          Let us try harder. In (<i>t</i>ⁿ − 1)² + 4<i>t</i>ⁿ = (<i>t</i>ⁿ + 1)² there is a square
          on both sides, so nearly all roots repeat. It does not help: with <i>n</i> = 2 the degree
          is 4, and there are 5 towers.
        </p>
      ),
      set: { kind: 'squares', n: 2, rings: false },
      task: {
        ask: 'Now choose “Two powers”, with n above 2. Count again.',
        done: kind === 'two' && n > 2,
      },
      papers: (
        <p>
          Equality holds in the first two families, as <i>s</i> = <i>n</i> + 1 and <i>s</i> = 2
          <i>n</i> + 1. In the third, <i>s</i> = <i>n</i> + 2.
        </p>
      ),
    },
    {
      text: (
        <>
          <p>
            Why? Take the derivative. Where <i>f</i> has a root three times, <i>f</i>′ has it twice:
            one bead less. So consider <i>W</i> = <i>f</i>′<i>g</i> − <i>fg</i>′. Every bead of{' '}
            <i>f</i> and of <i>g</i> above the first of its tower is a root of <i>W</i>.
          </p>
          <p>
            Now take <i>h</i> in place of <i>g</i>: <i>f</i>′<i>h</i> − <i>fh</i>′. Put in <i>f</i>{' '}
            + <i>g</i> for <i>h</i>, and the terms with <i>f</i> alone cancel. It is the same{' '}
            <i>W</i>. So one polynomial carries the extra beads of all three.
          </p>
        </>
      ),
      set: { kind: 'squares', n: 3, rings: false },
      task: {
        ask: 'Show the roots of W as rings, and compare them with the extra beads.',
        done: rings,
      },
      papers: (
        <p>
          The <b>Wronskian</b> <i>W</i> = <i>f</i>′<i>g</i> − <i>fg</i>′ = <i>f</i>′<i>h</i> −{' '}
          <i>fh</i>′ = <i>h</i>′<i>g</i> − <i>hg</i>′. It is not 0, as <i>f</i>/<i>g</i> is not
          constant. A root of multiplicity <i>r</i> gives it order at least <i>r</i> − 1.
        </p>
      ),
    },
    {
      text: (
        <>
          <p>
            But <i>W</i> has only so many roots. Its degree is less than that of <i>f</i> and{' '}
            <i>g</i> together. So:
          </p>
          <p>
            extra beads = all beads − towers ≤ degree of <i>W</i> &lt; beads of <i>f</i> and{' '}
            <i>g</i>.
          </p>
          <p>
            Take the beads of <i>f</i> and <i>g</i> away on both sides. What is left says: the beads
            of <i>h</i> are fewer than the towers. The same goes for <i>f</i> and for <i>g</i>. That
            is the whole proof. Here: {extra(sum)} extra beads, and <i>W</i> has degree{' '}
            {degree(wronskian(f, g))}.
          </p>
        </>
      ),
      set: { kind: 'squares', n: 3, rings: true },
      papers: (
        <p>
          deg <i>f</i> + deg <i>g</i> + deg <i>h</i> − <i>s</i> ≤ deg <i>W</i> ≤ deg <i>f</i> + deg{' '}
          <i>g</i> − 1, hence deg <i>h</i> ≤ <i>s</i> − 1.
        </p>
      ),
    },
    {
      text: (
        <>
          <p>
            Now to whole numbers. Towers become primes, and beads become prime factors. The extra
            beads are what high powers bring: 81 = 3·3·3·3 has three of them.
          </p>
          <p>
            One thing is missing: a whole number has no derivative. By the product rule 1 = 1·1
            would have derivative 0, and then so would 1 + 1 and every other. So there is no easy{' '}
            <i>W</i> that carries the extra factors of all primes at once. A preprint of December
            2026 says that it has found something in its place.
          </p>
        </>
      ),
      set: { ...ONE, n: 4, rings: true },
      papers: (
        <p>
          If D(<i>ab</i>) = D(<i>a</i>)<i>b</i> + <i>a</i>D(<i>b</i>), then D(1) = 2D(1) = 0. If D
          adds up too, D(<i>n</i>) = 0 for all <i>n</i>. The <i>abc</i> conjecture is the statement
          for integers, with log <i>c</i> ≤ (1 + ε) log rad(<i>abc</i>) + C<sub>ε</sub>.
        </p>
      ),
    },
  ];
}
