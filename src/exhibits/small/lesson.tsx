import type { Step } from '../../shell/Lesson';
import type { View } from './scene';

const NUMBER = { what: 'number', turns: 0, off: 0 };
const TABLE = { what: 'table', rounds: false, wraps: false };

export function lesson({ what, turns, off, rounds, wraps, r, q }: View): Step<View>[] {
  return [
    {
      text: (
        <>
          <p>
            A counter with six binary digits goes from 63 back to 0. So wind up the line of whole
            numbers, 64 to a turn. The counter shows only the direction: 1, 65 and 129 stand above
            one another.
          </p>
          <p>
            So here a number is small if 2 divides it often. 64 passes for 0, and 128 is smaller
            still: it passes for 0 even on a counter with seven digits.
          </p>
        </>
      ),
      set: { ...NUMBER, q: 6 },
    },
    {
      text: (
        <p>
          Let the reader also round to the nearest whole number. Then there are two ways to change a
          number without being noticed: by a whole turn, or by a little push.
        </p>
      ),
      set: { ...NUMBER, q: 6 },
      task: {
        ask: 'Take the white bead far from 1 in both ways, so that the reader still sees 1.',
        done: what === 'number' && turns > 0 && Math.abs(off) > 0.1 && Math.abs(off) < 0.5,
      },
    },
    {
      text: (
        <p>
          Now a table. Bars that stand up are large numbers, bars that hang are small fractions, and
          white is 1. Heights count factors of {2 ** q}. Every row is the one behind it divided by{' '}
          {2 ** q}, so all rows say the same. The rank is 1.
        </p>
      ),
      set: { ...TABLE, r: 4, q: 2 },
    },
    {
      text: (
        <p>
          Blue entries are whole turns for a counter with {q} digits. Orange ones are lost by
          rounding. What does the reader see?
        </p>
      ),
      set: { ...TABLE, r: 4, q: 2 },
      task: { ask: 'Switch on both losses.', done: what === 'table' && rounds && wraps },
    },
    {
      text: (
        <>
          <p>
            The identity, of full rank. Each loss alone already makes the rank look full, but only
            both together leave the plain identity.
          </p>
          <p>
            That is the danger for the prices of the last chapters: could errors of two kinds share
            a bit for nothing?
          </p>
        </>
      ),
      set: { ...TABLE, r: 4, q: 2, rounds: true, wraps: true },
    },
    {
      text: (
        <p>
          The trick has its own price. Each row it saves needs <i>q</i> more binary places behind
          the point. With few places for many digits kept, and little lost by rounding, the rank
          must come back, and so must the price of sharing.
        </p>
      ),
      set: { ...TABLE, r: 2, q: 3, rounds: true, wraps: true },
      task: {
        ask: 'Let one row pass for six. How many places does it need?',
        done: what === 'table' && r === 6,
      },
    },
    {
      text: (
        <>
          <p>
            {q * (r - 1)} places here. This is the heart of the word <i>arithmetic</i>: a bound that
            holds in the ordinary size and in the divisibility by 2 at the same time.
          </p>
          <p>Nothing is special about 2. What if we watch all primes at once?</p>
        </>
      ),
      set: { ...TABLE, r: 6, q: 3, rounds: false, wraps: false },
    },
  ];
}
