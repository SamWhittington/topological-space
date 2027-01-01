import type { Step } from '../../shell/Lesson';
import type { View } from './scene';

export function lesson({ d, open, who }: View): Step<View>[] {
  return [
    {
      text: (
        <>
          <p>
            A tensor is a table with several indices. Here are two with three: one each for Alice,
            Bob and Carol. Every bead is an entry 1, all else is 0.
          </p>
          <p>
            On the left all three show the same value: the shared word. On the right only two agree,
            and the third shows the first value. Colours say who stands aside.
          </p>
        </>
      ),
      set: { d: 8, open: 0, who: 0 },
      papers: (
        <p>
          A table with three indices is a <b>tensor of order three</b>. On the left Y = Σ <i>e</i>
          <sub>j</sub> ⊗ <i>e</i>
          <sub>j</sub> ⊗ <i>e</i>
          <sub>j</sub>. On the right U = Σ (<i>e</i>₁ ⊗ <i>e</i>
          <sub>j</sub> ⊗ <i>e</i>
          <sub>j</sub> + <i>e</i>
          <sub>j</sub> ⊗ <i>e</i>₁ ⊗ <i>e</i>
          <sub>j</sub> + <i>e</i>
          <sub>j</sub> ⊗ <i>e</i>
          <sub>j</sub> ⊗ <i>e</i>₁), over <i>j</i> from 2 to <i>d</i>. For <i>d</i> ≥ 3 it is the
          little Coppersmith–Winograd tensor.
        </p>
      ),
    },
    {
      text: (
        <p>
          How much must pass between people to make such a table? The classic test makes groups. Put
          Alice on one side, Bob and Carol on the other. The cube unfolds into a matrix, and its
          rank counts how many values must cross.
        </p>
      ),
      set: { d: 8, open: 0, who: 0 },
      task: { ask: 'Unfold both tables all the way.', done: open > 0.98 },
      papers: (
        <p>
          To set one person against the others is to choose a <b>cut</b>. The matrix is a{' '}
          <b>flattening</b>, and its rank a flattening rank. It cannot rise under restriction.
        </p>
      ),
    },
    {
      text: (
        <p>
          In both, every row is in use, and no column has two beads. So the rows are independent,
          and the rank is {d} on either side. Perhaps another person can tell the two apart?
        </p>
      ),
      set: { d: 8, open: 1, who: 0 },
      task: { ask: 'Set Bob against the others, then Carol.', done: who === 2 },
      papers: (
        <p>
          Every flattening rank of Y and of U is <i>d</i>.
        </p>
      ),
    },
    {
      text: (
        <>
          <p>
            None of these three ranks can. The price can. The left table costs 3/2 · log₂ <i>d</i>.
            The right one is only a choice among three wires of length 1. By the rules of the last
            chapter it costs at most log₂(<i>d</i> − 1) for a wire and 3/2 · log₂ 3 for the choice.
          </p>
        </>
      ),
      set: { d: 8, open: 0, who: 0 },
      task: {
        ask: 'Find the smallest number of values from which the curves prove the right one cheaper.',
        done: d === 25,
      },
      papers: (
        <p>
          P(Y) = 3/2 log₂ <i>d</i> and P(U) ≤ log₂(<i>d</i> − 1) + 3/2 log₂ 3. Here P is the largest
          value that any fair price on the plane gives. U is a restriction of the direct sum of
          three wires.
        </p>
      ),
    },
    {
      text: (
        <>
          <p>
            From there on the gap grows without end. So the right table cannot be turned into the
            left one by work that everyone does alone, though all three ranks would allow it.
          </p>
        </>
      ),
      set: { d: 64, open: 0, who: 0 },
      papers: (
        <p>
          Y ⪯ U would give P(Y) ≤ P(U). So Y is no restriction of U from <i>d</i> = 25 on.
        </p>
      ),
    },
    {
      text: (
        <>
          <p>
            The smallest case is famous. With two values the left table is one shared bit. The right
            one has three beads, one for each person who can stand aside. Physicists know the two as
            the GHZ state and the W state. All three ranks are 2 on both sides.
          </p>
          <p>
            Yet many copies of the right table give back only 0.918 shared bits for each copy. Why?
            Alice sees only where she herself stands aside. At best the three take turns, so for her
            that is one place in three. Among <i>n</i> places there are about 2 to the power 0.918
            <i>n</i> such patterns, and not 2 to the power <i>n</i>. She cannot name more words than
            she can see.
          </p>
        </>
      ),
      set: { d: 2, open: 0, who: 0 },
      papers: (
        <p>
          GHZ → W goes at the rate 1, and W → GHZ at the rate <i>h</i>(1/3) = 0.918, where <i>h</i>{' '}
          is the entropy of chapter 3. Conversions of this kind, which may fail but are kept when
          they succeed, are called <b>SLOCC</b>.
        </p>
      ),
    },
    {
      text: (
        <p>
          So ranks are not enough, and prices see more. The next chapter puts them to work on the
          best known question of this kind: how fast can matrices be multiplied?
        </p>
      ),
      set: { d: 8, open: 0, who: 0 },
      papers: (
        <p>
          Comparing tensors by all prices at once is the subject of the <b>asymptotic spectrum</b>.
        </p>
      ),
    },
  ];
}
