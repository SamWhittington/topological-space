import type { Step } from '../../shell/Lesson';
import type { Options } from './Rules';

const BLOCKS = { show: 'blocks', how: 'both' };

export function lesson({ show, how, a, b, share }: Options): Step<Options>[] {
  const blocks = show === 'blocks';
  return [
    {
      text: (
        <>
          <p>
            What must a price for tables do, if we are to trust it? Three things. First: work that
            everyone does alone never raises it. Nobody can share anything by working alone.
          </p>
          <p>
            The other two say what happens when there are two tables. Here are two shared words: one
            with 2 values, in gold, and one with 3, in blue.
          </p>
        </>
      ),
      set: { ...BLOCKS, a: 2, b: 3 },
      papers: (
        <p>
          A table is a <b>tensor</b> <i>T</i>. Work that everyone does alone is a{' '}
          <b>tensor restriction</b>, written <i>X</i> ⪯ <i>T</i>: one linear map for each person.
          The price <i>H</i> is <b>monotone</b>: if <i>X</i> ⪯ <i>T</i>, then <i>H</i>(<i>X</i>) ≤{' '}
          <i>H</i>(<i>T</i>).
        </p>
      ),
    },
    {
      text: (
        <p>
          Second rule: <b>both at once</b>. To share two words that have nothing to do with each
          other, pay for the one and for the other. The prices add. Each value of the first goes
          with each of the second, so the numbers of values multiply: 2 · 3 = 6.
        </p>
      ),
      set: { ...BLOCKS, a: 2, b: 3 },
      task: {
        ask: 'Choose two words that make one of 20 values when both are shared.',
        done: blocks && how === 'both' && a * b === 20,
      },
      papers: (
        <p>
          Both at once is the <b>tensor product</b> <i>T</i> ⊗ <i>U</i>, and <i>H</i>(<i>T</i> ⊗{' '}
          <i>U</i>) = <i>H</i>(<i>T</i>) + <i>H</i>(<i>U</i>). A shared word with <i>d</i> values is
          the diagonal tensor D(<i>d</i>), and D(2) ⊗ D(3) = D(6).
        </p>
      ),
    },
    {
      text: (
        <p>
          Third rule: <b>one or the other</b>. Now they share a word from the first set or a word
          from the second, and everyone knows which. The values stand side by side, so their numbers
          add: 2 + 3 = 5. For large sets that is far less than both at once.
        </p>
      ),
      set: { ...BLOCKS, how: 'either', a: 2, b: 3 },
      task: {
        ask: 'Find two sets with more than one value each, for which both rules give the same number.',
        done: blocks && a > 1 && b > 1 && a * b === a + b,
      },
      papers: (
        <p>
          One or the other is the <b>direct sum</b> <i>T</i> ⊕ <i>U</i>: two blocks that share no
          index at any site. D(2) ⊕ D(3) = D(5).
        </p>
      ),
    },
    {
      text: (
        <p>
          What does it cost to have a choice? Look at two sets that are alike. To share a word from
          the one or from the other is to share a word, and with it one bit that says which set. So
          the choice costs just as much as one more shared bit: 3/2.
        </p>
      ),
      set: { ...BLOCKS, how: 'either', a: 2, b: 5 },
      task: {
        ask: 'Make the two sets alike, and compare the price of the choice with that of one set.',
        done: blocks && how === 'either' && a === b,
      },
      papers: (
        <p>
          <i>T</i> ⊕ <i>T</i> = <i>T</i> ⊗ D(2), so <i>H</i>(<i>T</i> ⊕ <i>T</i>) = <i>H</i>(
          <i>T</i>) + Δ. Here Δ is half the way round the people, 3/2 on the triangle with sides 1.
        </p>
      ),
    },
    {
      text: (
        <>
          <p>
            The same with three tables that are alike: the choice among three is a shared word with
            three values. It costs 3/2 · log₂ 3 = 2.38 on top of one table. Keep this number for the
            next chapter.
          </p>
          <p>
            But what if the sets are not alike? Then the choice adds less to the price of the dearer
            set, as that one is chosen more often. How much less? Long words tell.
          </p>
        </>
      ),
      set: { ...BLOCKS, how: 'either', a: 1, b: 5 },
      papers: (
        <p>
          <i>m</i> summands alike: <i>H</i>(<i>T</i> ⊕ … ⊕ <i>T</i>) = <i>H</i>(<i>T</i>) + Δ log₂{' '}
          <i>m</i>.
        </p>
      ),
    },
    {
      text: (
        <>
          <p>
            Now words with many letters, each from the gold set or from the blue one. Every bar
            holds the words with the same share of gold. Its height is the bits for one letter: some
            say <i>where</i> the gold letters stand, the others say <i>which</i> letters they all
            are.
          </p>
          <p>
            All bars together are all words, with log₂ 5 bits for a letter. The longer the words,
            the closer the highest bar alone comes to that: nearly all the choice is in one bar.
          </p>
        </>
      ),
      set: { show: 'arch', a: 2, b: 3, share: 0.8, letters: 24 },
      task: {
        ask: 'Move the white bead to the top of the arch. What share of gold is that?',
        done: show === 'arch' && Math.abs(share - a / (a + b)) < 0.012,
      },
      papers: (
        <p>
          log₂(<i>a</i> + <i>b</i>) = max<sub>p</sub> [<i>h</i>(<i>p</i>) + <i>p</i> log₂ <i>a</i> +
          (1 − <i>p</i>) log₂ <i>b</i>]. Here <i>h</i> is the <b>entropy</b>, and the highest point
          is at <i>p</i> = <i>a</i>/(<i>a</i> + <i>b</i>).
        </p>
      ),
    },
    {
      text: (
        <>
          <p>
            At the top gold has just its share of the values, 2 of 5. So for shared words the third
            rule is plain counting.
          </p>
          <p>
            For other tables we ask for the same. Let every table count as some number of values,
            which need not be whole. Both at once: multiply. One or the other: add. The price is 3/2
            times the logarithm. This is a real demand: long words show only that a choice counts
            for at least the sum, and some ways of counting give more.
          </p>
        </>
      ),
      set: { show: 'arch', a: 2, b: 3, share: 0.4, letters: 60 },
      papers: (
        <>
          <p>
            The number that a table counts as is a <b>spectral point</b> φ: monotone, φ(<i>T</i> ⊗{' '}
            <i>U</i>) = φ(<i>T</i>) φ(<i>U</i>), φ(<i>T</i> ⊕ <i>U</i>) = φ(<i>T</i>) + φ(<i>U</i>),
            and φ(D(<i>d</i>)) = <i>d</i>. The price is <i>H</i> = Δ log₂ φ.
          </p>
          <p>
            All spectral points together are Strassen’s <b>asymptotic spectrum</b>. They decide
            which tables can be turned into which, for many copies at a time.
          </p>
        </>
      ),
    },
  ];
}
