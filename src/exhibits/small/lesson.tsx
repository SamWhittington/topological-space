import type { Step } from '../../shell/Lesson';
import { fewest } from './model';
import { PAPERS } from './papers';
import type { View as Plates } from './plates';
import type { View } from './scene';

const NUMBER = { what: 'number', turns: 0, off: 0 };
const TABLE = { what: 'table', rounds: false, wraps: false };

export function lesson({
  what,
  turns,
  off,
  rounds,
  wraps,
  r,
  q,
  b,
}: View & Plates): Step<View & Plates>[] {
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
      papers: PAPERS[0],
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
      papers: PAPERS[1],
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
      papers: PAPERS[2],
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
      papers: PAPERS[3],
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
      papers: PAPERS[4],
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
      papers: PAPERS[5],
    },
    {
      text: (
        <>
          <p>
            Why can it not be done with fewer places? One number tells: the determinant. Take the
            whole turns out of the table, but leave the small fractions in. Then only these
            fractions are between it and the identity. Let D be the determinant of this table.
          </p>
          <p>
            First measure D by its size. The table is close to the identity, whose determinant is 1.
            So D is at most a little above 1. That is the orange plate.
          </p>
        </>
      ),
      set: { what: 'plates', r: 4, q: 3, b: 9 },
      papers: PAPERS[6],
    },
    {
      text: (
        <>
          <p>
            Now measure D by its twos. Each of its rows is a row of the first table less a row of
            whole turns. So D is a sum of determinants that take every row from the one or from the
            other. Two rows of the first table say the same, and then the determinant is 0. So at
            most one row comes from there. The others are whole turns and bring <i>q</i> twos each.
            The one row may take some back, one for every binary place.
          </p>
          <p>
            So D is a multiple of a power of two, the blue plate. And D is not 0, as so little is
            between its table and the identity. So it cannot lie below the blue plate. It must fit
            between the two.
          </p>
        </>
      ),
      set: { what: 'plates', r: 4, q: 3, b: 4 },
      task: {
        ask: 'Allow more places until there is room for D. What is the smallest number?',
        done: what === 'plates' && b === fewest(r, q),
      },
      papers: PAPERS[7],
    },
    {
      text: (
        <>
          <p>
            One number, measured twice: its size says it is small, and its twos say it is large.
            This is the heart of the word <i>arithmetic</i>. The proof for prices is much longer,
            but it lives on the same clash.
          </p>
          <p>Nothing is special about 2. What if we watch all primes at once?</p>
        </>
      ),
      set: { ...TABLE, r: 6, q: 3, rounds: false, wraps: false },
      papers: PAPERS[8],
    },
  ];
}
