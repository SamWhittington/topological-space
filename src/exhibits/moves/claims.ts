import type { Claim } from '../../shell/Claims';

export const CLAIMS: Claim[] = [
  {
    text: 'How knotted is a rope? One measure is how often it has to pass through itself, at the least, until no knot is left. For the knot 7₁, and for its mirror image, it is three times.',
    status: 'theorem',
    source: {
      cite: 'Kronheimer and Mrowka, Gauge theory for embedded surfaces I, for all knots of this kind',
      url: 'https://doi.org/10.1016/0040-9383(93)90051-V',
    },
  },
  {
    text: 'So for both in one rope one expects three and three, which is six. For 88 years nobody could prove that such numbers add up, or find a case in which they do not. In 2025 Brittenham and Hermiller found this one: five are enough.',
    status: 'theorem',
    source: {
      cite: 'Brittenham and Hermiller, Unknotting number is not additive under connected sum',
      url: 'https://arxiv.org/abs/2506.24088',
    },
  },
  {
    text: 'These are five such changes. Twice the rope is drawn anew in between: it is the same knot, only lying otherwise. That was checked with the program SnapPy, and here by Alexander’s polynomial, which does not depend on how a knot lies.',
    status: 'checked',
    test: 'draws the same knot anew: its polynomial does not change',
  },
  {
    text: 'After the fifth change no knot is left. Pulled tight, the rope would be a plain ring.',
    status: 'checked',
    test: 'begins with the square of the polynomial of 7_1, and ends with that of no knot',
  },
];
