import type { Claim } from '../../shell/Claims';

const OUTLINE = {
  cite: 'Alpöge, An exotic four-sphere',
  url: 'https://github.com/manolesc/ExoticFourSphere',
};

export const CLAIMS: Claim[] = [
  {
    text: 'There is a space of four dimensions that can be bent into the 4-sphere, but never smoothly: some crease always stays. Whether there is one was the last case of Poincaré’s conjecture. The answer came in December 2026, from two groups working with AI, and computers have checked both proofs. As of 31 December 2026 the written papers had not been refereed.',
    status: 'theorem',
    source: {
      cite: 'Sutherland, who ran both proofs through several checkers',
      url: 'https://math.mit.edu/~drew/exotic4sphere/',
    },
  },
  {
    text: 'This one is made of two copies of an open piece of the plane of two complex numbers. Each has eight ends, and the sixteen are glued in pairs by formulas. Our own program has checked that each formula undoes the one that leads back.',
    status: 'checked',
    source: OUTLINE,
    test: 'are involutions, or inverse to one another',
  },
  {
    text: 'Where ends meet there are 24 corners. Go round one through the doors, and you are back after three steps or after four. Round four, a gap is left, which is filled with a torus thickened by a disc; round the other three it closes by itself.',
    status: 'checked',
    source: OUTLINE,
    test: 'fall into four cycles of length three and three of length four',
  },
  {
    text: 'The result has Euler number 2, and every loop in it can be shrunk to a point. So it can be bent into the 4-sphere, by a theorem of Freedman. One sign that the outline leaves open is taken from the full paper: with the other, not all loops could be shrunk.',
    status: 'checked',
    source: {
      cite: 'Freedman, The topology of four-dimensional manifolds',
      url: 'https://doi.org/10.4310/jdg/1214437136',
    },
    test: 'the matrix of the paper gives the trivial group',
  },
  {
    text: 'These pictures show how the space is built. That it is exotic cannot be seen in them, nor in any: it is found by counting the solutions of an equation on it, which comes out otherwise than on the ordinary sphere.',
    status: 'theorem',
    source: OUTLINE,
  },
];
