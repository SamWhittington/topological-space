import type { Step } from '../../shell/Lesson';
import { order, primes, rankAt } from './model';

interface State {
  numbers: readonly number[];
  lambda: number;
}
type Options = { numbers: string; lambda: number };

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
      set: { numbers: '720', lambda: 1 },
    },
    {
      text: (
        <p>
          So a number that is small at many primes must be large in the ordinary way. This balance
          is called the product formula.
        </p>
      ),
      set: { numbers: '720', lambda: 1 },
      task: {
        ask: 'Find a number whose longest step down is at 5, and which has a step at 2 as well.',
        done: numbers.length === 1 && deepest === 5 && own.includes(2),
      },
    },
    {
      text: (
        <p>
          Now a table with two numbers on its diagonal. Green lamps show its rank modulo each prime:
          one goes out as soon as the prime divides a number. The price, in blue, sees more.
        </p>
      ),
      set: { numbers: '1.2', lambda: 1 },
      task: {
        ask: 'Choose numbers that make the step at 2 as long as it can be, while its lamps stay as they are.',
        done:
          numbers.length === 2 &&
          rankAt(numbers, 2) === 1 &&
          Math.max(...numbers.map((a) => order(a, 2))) >= 9,
      },
    },
    {
      text: (
        <p>
          For tables the staircase need not come back to the floor. But it never goes below it:
          something is left over, on the right. This inequality takes the place of the balance.
        </p>
      ),
      set: { numbers: '4.90', lambda: 1 },
      task: {
        ask: 'Choose two numbers above 1 that leave as little over as possible.',
        done: numbers.length === 2 && numbers[0] === numbers[1] && numbers[0] > 1,
      },
    },
    {
      text: (
        <>
          <p>
            Equal numbers leave the least: λ/2 times the logarithm of the rank. It comes from the
            ordinary size of the table, which grows with the number of its entries.
          </p>
          <p>
            One inequality for all primes at once, and for tables with any number of indices at any
            points of a plane: this is the tool that the new proofs in number theory are built on.
            The dial λ says how much sizes count against sharing.
          </p>
        </>
      ),
      set: { numbers: '12.18.50', lambda: 1 },
    },
  ];
}
