import type { Claim } from '../../shell/Claims';

const COST = {
  cite: 'Feng, Arithmetic tensor geometry and the cost of sharing information, a preprint',
  url: 'https://arxiv.org/abs/2612.21913',
};

export const CLAIMS: Claim[] = [
  {
    text: 'Lamps that pass all three stencils stand for a shared word exactly if no two of them look alike to anyone. In the language of tensors, local maps have then turned three wires into one shared label. What is counted is how much the wires can carry, not how often a setting passes.',
    status: 'checked',
    test: 'leave a shared label exactly when nobody is in doubt',
  },
  {
    text: 'With three values on each wire six words can be shared, which costs 1.84 bits of wire for a shared bit. Seven words cannot be shared with stencils: our program has tried all sets. With eight values a search has found 32 words, which cost 1.80.',
    status: 'checked',
    test: 'bring a shared bit below two bits of wire with three values, and six words are the most',
  },
  {
    text: 'However the three wires are used, a shared bit costs at least 3/2. At each person two wires end, and together they must name the word. Add this up for all three: every wire is counted twice.',
    status: 'theorem',
    source: COST,
    test: 'never cost less than one and a half bits of wire for a shared bit',
  },
  {
    text: 'The cost comes as near to 3/2 as one likes, for long words. Words are then three numbers at equal steps. The allowed steps hold no three different numbers at equal steps themselves, and such sets can be so large that almost no bits are lost.',
    status: 'theorem',
    source: COST,
    test: 'let equal steps pass, and only these, if the steps hold no progression',
  },
  {
    text: 'Let words start at every number. Then equal steps first cost less than 2 when there are 7 values: the steps 1 and 2, up and down, let 16 words through, the wire in the middle needs only 5 of the values, and the cost is 1.98. Our program has tried all sets of steps up to there. To stop some starts can be cheaper still: of the numbers 0 to 4, with even starts only, six words pass for 1.84.',
    status: 'checked',
    test: 'cost less than two bits of wire with equal steps first at 7 values, if every start is allowed',
  },
];
