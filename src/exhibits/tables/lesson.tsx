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
    },
    {
      text: (
        <>
          <p>
            None of these three ranks can. The price can. The left table costs 3/2 · log₂ <i>d</i>.
            The right one is only a choice among three wires. It costs at most log₂(<i>d</i> − 1)
            for the wire and 3/2 · log₂ 3 for the choice.
          </p>
        </>
      ),
      set: { d: 8, open: 0, who: 0 },
      task: {
        ask: 'Find the smallest number of values from which the curves prove the right one cheaper.',
        done: d === 25,
      },
    },
    {
      text: (
        <>
          <p>
            From there on the gap grows without end. So the right table cannot be turned into the
            left one by work that everyone does alone, though all three ranks would allow it.
          </p>
          <p>
            So far all entries were exact. Number theory has to live with errors, and it knows two
            kinds of small. That is where the geometry becomes arithmetic.
          </p>
        </>
      ),
      set: { d: 64, open: 0, who: 0 },
    },
  ];
}
