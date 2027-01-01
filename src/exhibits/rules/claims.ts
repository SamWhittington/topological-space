import type { Claim } from '../../shell/Claims';

const FENG = 'https://arxiv.org/abs/2612.21913';
const SHARING = 'Feng, Arithmetic tensor geometry and the cost of sharing information';

export const CLAIMS: Claim[] = [
  {
    text: 'For shared words the rules are plain counting. Both at once make a word with a · b values, and one or the other a word with a + b values.',
    status: 'checked',
    test: 'multiply the values of two shared words at once, and add those of one or the other',
  },
  {
    text: 'The ranks of the next chapter obey all three rules too. What they miss is the length of the wires: a wire between two people on the same side costs nothing.',
    status: 'checked',
    source: { cite: `${SHARING}, section 2.2, a preprint`, url: FENG },
    test: 'are obeyed by the rank of a matrix',
  },
  {
    text: 'A choice between two tables that are alike is one of them together with a shared bit. So m tables alike cost 3/2 · log₂ m more than one, on the triangle with sides 1.',
    status: 'checked',
    test: 'charge for a choice among tables alike what a shared word costs that says which',
  },
  {
    text: 'The bars together hold (a + b)ⁿ words of n letters. The highest bar holds at least one part in n + 1 of them, so for long words it has nearly all the bits. The bars approach the arch, whose top is log₂(a + b).',
    status: 'checked',
    source: { cite: `${SHARING}, section 2.3, a preprint`, url: FENG },
    test: 'follow from long words: all bars are all words, and the highest holds nearly all bits',
  },
  {
    text: 'If a count obeys the first two rules, and counts a shared word as its values, then long words show that a choice counts for at least the sum. It may count for more: the root of the product of two ranks is such a count, and it gives 3 where the sum is 2√2. So the third rule has to be asked for.',
    status: 'checked',
    source: { cite: `${SHARING}, section 3.4, a preprint`, url: FENG },
    test: 'need the third as well: averages of ranks obey the others, and count too much for a choice',
  },
  {
    text: 'Take all ways of counting that obey these rules. One table can be turned into another, for many copies at a time and with help that costs as good as nothing for each copy, exactly if none of these counts would rise. This is Strassen’s theorem of 1988.',
    status: 'theorem',
    source: { cite: `Strassen 1988, as told in ${SHARING}, section 2.5, a preprint`, url: FENG },
  },
];
