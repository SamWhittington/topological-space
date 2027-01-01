import type { Step } from '../../shell/Lesson';
import { height, order, primes, rankAt } from './model';

interface State {
  numbers: readonly number[];
  lambda: number;
}
type Options = { numbers: string; lambda: number; ceilings: boolean };

export function lesson({ numbers }: State): Step<Options>[] {
  const own = primes(numbers);
  const [first] = numbers;
  const deepest = [...own].sort((p, q) => p ** order(first, p) - q ** order(first, q)).at(-1);
  return [
    {
      text: (
        <>
          <p>
            A whole number has many sizes: its ordinary size, and one for each prime. 720 can be
            divided by 2 four times, so its size at 2 is 1/16: many twos make it small there.
          </p>
          <p>
            Gold climbs by the ordinary size. From there every prime goes down by its own. At the
            end we are back on the floor, exactly. Steps show logarithms, so multiplying sizes means
            adding steps.
          </p>
        </>
      ),
      set: { numbers: '720', lambda: 1, ceilings: false },
      papers: (
        <p>
          |<i>x</i>|<sub>p</sub> = <i>p</i>
          <sup>−v</sup>, where <i>v</i> counts the factors <i>p</i> in <i>x</i>. Together with the
          ordinary absolute value these are the <b>places</b> <i>v</i> of Q.
        </p>
      ),
    },
    {
      text: (
        <p>
          So a number that is small at many primes must be large in the ordinary way. This balance
          is called the product formula.
        </p>
      ),
      set: { numbers: '720', lambda: 1, ceilings: false },
      task: {
        ask: 'Find a number whose longest step down is at 5, and which has a step at 2 as well.',
        done: numbers.length === 1 && deepest === 5 && own.includes(2),
      },
      papers: (
        <p>
          <b>Product formula</b>: Σ<sub>v</sub> log |<i>x</i>|<sub>v</sub> = 0 for every <i>x</i> ≠
          0.
        </p>
      ),
    },
    {
      text: (
        <p>
          Now a table with two numbers on its diagonal. Green lamps show its rank modulo each prime:
          one goes out as soon as the prime divides a number. The price, in blue, sees more.
        </p>
      ),
      set: { numbers: '1.2', lambda: 1, ceilings: false },
      task: {
        ask: 'Choose numbers that make the step at 2 as long as it can be, while its lamps stay as they are.',
        done:
          numbers.length === 2 &&
          rankAt(numbers, 2) === 1 &&
          Math.max(...numbers.map((a) => order(a, 2))) >= 9,
      },
      papers: (
        <p>
          T = diag(1, <i>p</i>
          <sup>m</sup>) has the common price H(T) = log 2, and at <i>p</i> the <b>local price</b> P
          <sub>p</sub>(T) = log(1 + <i>p</i>
          <sup>−λm</sup>). Logarithms are natural here.
        </p>
      ),
    },
    {
      text: (
        <p>
          For tables the staircase need not come back to the floor. But it never goes below it:
          something is left over, on the right. This inequality takes the place of the balance.
        </p>
      ),
      set: { numbers: '4.90', lambda: 1, ceilings: false },
      task: {
        ask: 'Choose two numbers above 1 that leave as little over as possible.',
        done: numbers.length === 2 && numbers[0] === numbers[1] && numbers[0] > 1,
      },
      papers: (
        <p>
          <b>Adelic comparison</b>, theorem A.1: Σ<sub>v</sub> <i>n</i>
          <sub>v</sub> (E P<sub>v</sub>(T) − H(T)) ≥ 0 for every T ≠ 0. E is an average over a law
          for the local prices, and <i>n</i>
          <sub>v</sub> are weights, which add up to 1 over each place of Q.
        </p>
      ),
    },
    {
      text: (
        <>
          <p>
            Equal numbers leave the least: λ/2 times the logarithm of the rank. It comes from the
            ordinary size of the table, which grows with the number of its entries.
          </p>
        </>
      ),
      set: { numbers: '12.18.50', lambda: 1, ceilings: false },
      papers: (
        <p>
          At the ordinary place a direct sum is combined at the scale W(S) + λ/2, and at primes at
          W(S). So D(<i>q</i>) has the value (W(S) + λ/2) log <i>q</i> there. This gives the λ/2.
        </p>
      ),
    },
    {
      text: (
        <>
          <p>
            No step may be as high as it likes. Every place has a ceiling: λ times the logarithm of
            the largest entry there. At the ordinary place it is the root of the sum of squares. The
            thin staircase takes every step up to its ceiling.
          </p>
          <p>
            The gap between the two staircases grows wherever the table has lost something. With 1
            and 512, a row is as good as lost at 2. At the ordinary size the 1 is lost beside the
            512. In red you see all that is lost.
          </p>
        </>
      ),
      set: { numbers: '1.512', lambda: 1, ceilings: true },
      task: {
        ask: 'Choose two numbers above 1 for which nothing is lost anywhere.',
        done: numbers.length === 2 && numbers[0] === numbers[1] && numbers[0] > 1,
      },
      papers: (
        <p>
          P<sub>v</sub>(T) ≤ H(T) + λ log F<sub>v</sub>(T). F<sub>v</sub> is the Euclidean norm of
          the entries at the ordinary place, and the largest of their sizes at a prime.
        </p>
      ),
    },
    {
      text: (
        <p>
          The thin staircase ends at λ times the <b>height</b> of the table. That is its size at all
          places together. To multiply all entries by the same number does not change the height:
          what is won in the ordinary size is lost at the primes.
        </p>
      ),
      set: { numbers: '3.4', lambda: 1, ceilings: true },
      task: {
        ask: 'Find two larger numbers with the same height as 3 and 4.',
        done:
          numbers.length === 2 &&
          Math.min(...numbers) > 3 &&
          Math.abs(height(numbers) - Math.log(5)) < 1e-9,
      },
      papers: (
        <p>
          The <b>logarithmic height</b> is <i>h</i>(T) = Σ<sub>v</sub> <i>n</i>
          <sub>v</sub> log F<sub>v</sub>(T). By the product formula <i>h</i>(<i>x</i>T) = <i>h</i>
          (T).
        </p>
      ),
    },
    {
      text: (
        <>
          <p>
            Now all is in place for a proof. The staircase never ends below the floor. So all that
            is lost, at all places together, is at most λ times the height.
          </p>
          <p>
            Suppose somebody claims a relation between numbers. Build a table from it. Show that
            this table must lose much at many primes. Show too that its height is small. If the
            losses are more than λ times the height, there is no such table, and the relation was
            false.
          </p>
          <p>
            The inequality holds for tables with any number of indices, at any points of a plane.
            The new proofs in number theory are built on it.
          </p>
        </>
      ),
      set: { numbers: '12.18.50', lambda: 1, ceilings: true },
      papers: (
        <p>
          With the gaps <i>g</i>
          <sub>v</sub> = H(T) + λ log F<sub>v</sub>(T) − P<sub>v</sub>(T) ≥ 0 we get Σ<sub>v</sub>{' '}
          <i>n</i>
          <sub>v</sub> E <i>g</i>
          <sub>v</sub> ≤ λ <i>h</i>(T).
        </p>
      ),
    },
  ];
}
