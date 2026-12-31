import type { Claim } from '../../shell/Claims';

export const CLAIMS: Claim[] = [
  {
    text: 'The octagon is a closed surface with two handles: opposite sides are the same line. All octagons in the disc are copies of it, so each blow falls on all of them at once.',
    status: 'checked',
    test: 'close up from an octagon, with the area 4 pi',
  },
  {
    text: 'What you hear are the tones of the surface, each at the pitch of the root of its eigenvalue. They are worked out here and agree with the known ones of Bolza’s surface, the most symmetric with two handles.',
    status: 'checked',
    source: {
      cite: 'Strohmaier and Uski, An algorithm for the computation of eigenvalues on hyperbolic surfaces',
      url: 'https://doi.org/10.1007/s00220-012-1557-1',
    },
    test: 'have the tones that are known for the surface of Bolza',
  },
  {
    text: 'Draw the octagon out into a star, and the surface sounds deeper, though its area is the same. It grows two long thin tubes: in its lowest tone one swings up while the other swings down, and waves need longer to run along them.',
    status: 'checked',
    test: 'have a lower first tone the farther they are drawn out',
  },
  {
    text: 'The larger a surface, the more eigenvalues crowd down to 1/4, and no very large one can keep its lowest much above that. Yet very large surfaces chosen by chance nearly always come close to it.',
    status: 'theorem',
    source: {
      cite: 'Anantharaman and Monk, Friedman–Ramanujan functions in random hyperbolic geometry; Hide and Magee found the first such surfaces',
      url: 'https://arxiv.org/abs/2502.12268',
    },
  },
];
