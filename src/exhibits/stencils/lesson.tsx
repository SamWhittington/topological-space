import type { Step } from '../../shell/Lesson';
import { around, best, progressions, write } from './model';

const two = write(
  around(2, [
    [0, 0, 0],
    [1, 1, 0],
  ]),
);

interface State {
  n: number;
  words: number;
  /** Whether there are words and nobody is in doubt. */
  clean: boolean;
  shut: boolean;
}

export function lesson({ n, words, clean, shut }: State): Step<{ n: number; stencils: string }>[] {
  return [
    {
      text: (
        <>
          <p>
            Alice, Bob and Carol want to end up with the same word. Between every two of them runs a
            wire. It carries a number that only its two ends can see: <i>i</i> from Alice to Bob,{' '}
            <i>j</i> from Bob to Carol, <i>k</i> from Carol to Alice.
          </p>
          <p>
            Each lamp in the cube is one setting of the three wires. Everyone has a wall of tiles,
            and where two walls meet runs the wire that these two share.
          </p>
        </>
      ),
      set: { n: 2, stencils: '' },
      papers: (
        <p>
          A wire with <i>n</i> values between Alice and Bob is the tensor D<sub>AB</sub>(<i>n</i>) =
          Σ<sub>i</sub> <i>e</i>
          <sub>i</sub> ⊗ <i>e</i>
          <sub>i</sub>. The three wires together are D<sub>AB</sub>(<i>n</i>) ⊗ D<sub>BC</sub>(
          <i>n</i>) ⊗ D<sub>CA</sub>(<i>n</i>). Every lamp is one of its entries 1. Alice’s index is
          the pair (<i>k</i>, <i>i</i>), Bob’s (<i>i</i>, <i>j</i>), Carol’s (<i>j</i>, <i>k</i>).
        </p>
      ),
    },
    {
      text: (
        <p>
          Everyone sees only two of the three numbers. So the simplest thing Alice can do is let
          some pairs pass and stop others. Her rule is a stencil: it shades the cube along the
          direction that she cannot see.
        </p>
      ),
      set: { n: 2, stencils: '' },
      task: {
        ask: 'Shut a tile, on a wall or below. Which lamps go out?',
        done: shut,
      },
      papers: (
        <p>
          A stencil is the simplest linear map: it keeps some basis vectors and sends the others to
          0. One linear map for each person makes a <b>tensor restriction</b>, written <i>X</i> ⪯{' '}
          <i>T</i>.
        </p>
      ),
    },
    {
      text: (
        <p>
          A lamp that passes all three stencils is a word they may share. But two lamps in one row
          look alike to somebody. A red bar marks the doubt: that person cannot tell which word it
          is.
        </p>
      ),
      set: { n: 2, stencils: '' },
      task: { ask: 'Leave two lamps, and no red bar.', done: clean && words === 2 },
      papers: (
        <p>
          What is left is the <b>diagonal tensor</b> D<sub>ABC</sub>(<i>N</i>) = Σ <i>e</i>
          <sub>w</sub> ⊗ <i>e</i>
          <sub>w</sub> ⊗ <i>e</i>
          <sub>w</sub>, one term for each of the <i>N</i> words. Physicists call it a GHZ state.
        </p>
      ),
    },
    {
      text: (
        <p>
          Here is the obvious way. The wire <i>k</i> stays at 0. Bob sees <i>i</i> and <i>j</i> and
          keeps only equal ones. Two wires of one bit each buy one shared bit, so a shared bit costs
          2. Must it?
        </p>
      ),
      set: { n: 2, stencils: two },
      papers: (
        <p>
          D<sub>ABC</sub>(2) ⪯ D<sub>AB</sub>(2) ⊗ D<sub>BC</sub>(2). The cost of the wires is the
          sum of log₂ of their dimensions.
        </p>
      ),
    },
    {
      text: (
        <p>
          Now every wire has three values. The more words get through without a doubt, the cheaper
          each shared bit becomes. Two wires alone would give three words, at the same old price of
          2.
        </p>
      ),
      set: { n: 3, stencils: '' },
      task: {
        ask: 'Find at least five words without a red bar. Six can be done, and seven cannot.',
        done: n === 3 && clean && words > 4,
      },
      papers: (
        <p>
          The largest <i>N</i> with D(<i>N</i>) ⪯ <i>T</i> is the <b>subrank</b> of <i>T</i>. Here
          we look for it with stencils only, which are not all linear maps. So the 6 is a lower
          bound for the subrank.
        </p>
      ),
    },
    {
      text: (
        <>
          <p>
            Six words, 1.84 bits of wire for a shared bit. Coloured threads show what each person
            sees: no two threads end at one tile.
          </p>
          <p>
            How far down can it go? At Alice two wires end, and these two must name the word. The
            same holds for Bob and Carol. Add up, and every wire counts twice: so a shared bit costs
            at least <b>3/2</b>.
          </p>
        </>
      ),
      set: { n: 3, stencils: write(best(3)) },
      papers: (
        <p>
          Let the wires at Alice carry <i>a</i> and <i>c</i> bits, and the word <i>m</i> bits. Bob
          and Carol together against Alice: a matrix of rank 2<sup>m</sup> made from one of rank 2
          <sup>a+c</sup>. So <i>a</i> + <i>c</i> ≥ <i>m</i>, and in the same way for the others. The
          sum is 2(<i>a</i> + <i>b</i> + <i>c</i>) ≥ 3<i>m</i>.
        </p>
      ),
    },
    {
      text: (
        <>
          <p>
            A recipe for long words: three numbers at equal steps, <i>i</i>, <i>i + b</i>,{' '}
            <i>i + 2b</i>. Bob checks the first step, Carol the second, and Alice half the whole
            way. If the steps allowed hold no three different numbers at equal steps, these three
            must be the same.
          </p>
          <p>
            With 8 values the recipe costs 1.99. The most words we know there, 32 from a search,
            cost 1.80. But no search gets far, and the recipe goes on: with very many values its
            cost creeps down to 3/2, and never below. Why just that number? It is half the way round
            a triangle.
          </p>
        </>
      ),
      set: { n: 8, stencils: write(progressions(8)) },
      papers: (
        <p>
          There are sets of <i>n</i>
          <sup>1−o(1)</sup> steps below <i>n</i> without three in arithmetic progression. They give{' '}
          <i>n</i>
          <sup>2−o(1)</sup> words, and 3 log <i>n</i> / ((2 − o(1)) log <i>n</i>) → 3/2.
        </p>
      ),
    },
  ];
}
