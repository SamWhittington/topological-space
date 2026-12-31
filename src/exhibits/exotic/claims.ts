import type { Claim } from '../../shell/Claims';

const OUTLINE = {
  cite: 'Alpöge, An exotic four-sphere',
  url: 'https://github.com/manolesc/ExoticFourSphere',
};

export const CLAIMS: Claim[] = [
  {
    text: 'There is a space of four dimensions that can be matched with the 4-sphere point for point without tearing, but never smoothly in both directions. This was the smooth form of Poincaré’s conjecture in dimension four, long open; the answer is that it fails. It came in December 2026, from OpenAI and from Levent Alpöge at Anthropic, both using AI. Computers have checked a formal version of each proof. As of 31 December 2026 the written papers had not been refereed.',
    status: 'theorem',
    source: {
      cite: 'Sutherland, who ran both proofs through several checkers',
      url: 'https://math.mit.edu/~drew/exotic4sphere/',
    },
  },
  {
    text: 'This one is made of two copies of an open piece of the plane of two complex numbers. Each has eight ends, and the sixteen are glued in pairs by formulas. Our own program has checked, at sample points, that each formula undoes the one that leads back.',
    status: 'checked',
    source: OUTLINE,
    test: 'are involutions, or inverse to one another',
  },
  {
    text: 'Ends meet in 24 places. Going round them through the doors, you come back in seven rounds. Four of these take three steps and leave a gap, which is filled with a thickened torus. The other three take four steps and close by themselves.',
    status: 'checked',
    source: OUTLINE,
    test: 'fall into four cycles of length three and three of length four',
  },
  {
    text: 'Then every point is made one with its twin in the other copy. The points that are their own twins form a torus, and this is taken out and put back differently. Our program finds that the result has Euler number 2 and that every loop in it can be shrunk to a point. As it is closed and smooth, which we take from the paper, a theorem of Freedman says that it matches the 4-sphere without tearing.',
    status: 'checked',
    source: {
      cite: 'Alpöge, An exotic four-sphere, theorem 2.10; Freedman, The topology of four-dimensional manifolds',
      url: 'https://github.com/manolesc/ExoticFourSphere',
    },
    test: 'the matrix of the paper gives the trivial group',
  },
  {
    text: 'These pictures show how the space is built. That it is exotic cannot be seen in them. The proof supposes that it is the ordinary sphere, and counts the solutions of certain equations in two ways. One gives zero, the other does not.',
    status: 'theorem',
    source: OUTLINE,
  },
];
