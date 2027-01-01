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
    text: 'So for both in one rope one expects three and three, which is six. For 88 years nobody could prove that such numbers add up, or find a case in which they do not. In 2025 Brittenham and Hermiller found this one: five are enough. Whether four would do is not known.',
    status: 'theorem',
    source: {
      cite: 'Brittenham and Hermiller, Unknotting number is not additive under connected sum',
      url: 'https://arxiv.org/abs/2506.24088',
    },
  },
  {
    text: 'These are five such changes. Twice the rope is drawn anew in between: it is the same knot, only lying otherwise. That was checked with the program SnapPy, and here by Jones’ polynomial, which does not depend on how a knot lies, and tells this one from its mirror image.',
    status: 'checked',
    test: 'draws the same knot anew, and not its mirror image',
  },
  {
    text: 'After the fifth change no knot is left. Pulled tight, the rope would be a plain ring. Its polynomial is 1, and no knot drawn with up to 24 crossings has that.',
    status: 'checked',
    source: {
      cite: 'Tuzun and Sikora, Verification of the Jones unknot conjecture up to 24 crossings',
      url: 'https://arxiv.org/abs/2003.06724',
    },
    test: 'begins with the knot 7_1 and its mirror image, and ends with no knot',
  },
];
