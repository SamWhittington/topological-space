import type { Claim } from '../../shell/Claims';

const COST = {
  cite: 'Feng, Arithmetic tensor geometry and the cost of sharing information, a preprint',
  url: 'https://arxiv.org/abs/2612.21913',
};

export const CLAIMS: Claim[] = [
  {
    text: 'Lamps that pass all three stencils stand for a shared word exactly if no two of them look alike to anyone. In the language of tensors, local maps have then turned three wires into one shared label.',
    status: 'checked',
    test: 'leave a shared label exactly when nobody is in doubt',
  },
  {
    text: 'With three values on each wire six words can be shared, which costs 1.84 bits of wire for a shared bit. Seven words cannot be shared with stencils: our program has tried all sets.',
    status: 'checked',
    test: 'bring a shared bit below two bits of wire with three values, and six words are the most',
  },
  {
    text: 'No way of sharing costs less than 3/2. At each person two wires end, and together they must name the word. Add this up for all three: every wire is counted twice.',
    status: 'theorem',
    source: COST,
    test: 'never cost less than one and a half bits of wire for a shared bit',
  },
  {
    text: 'The cost comes as near to 3/2 as one likes, for long words. Words are then three numbers at equal steps. The allowed steps hold no three numbers at equal steps themselves, and such sets can be so large that almost no bits are lost.',
    status: 'theorem',
    source: COST,
    test: 'let equal steps pass, and only these, if the steps hold no progression',
  },
];
