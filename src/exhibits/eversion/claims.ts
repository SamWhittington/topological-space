import type { Claim } from '../../shell/Claims';

export const CLAIMS: Claim[] = [
  {
    text: 'A sphere can be turned inside out without a tear or a crease, if it may pass through itself. Smale proved it in the 1950s, some years before anyone could show how.',
    status: 'theorem',
    source: {
      cite: 'Smale, A classification of immersions of the two-sphere',
      url: 'https://doi.org/10.1090/S0002-9947-1959-0104227-9',
    },
  },
  {
    text: 'What you see is exact: explicit formulas give every point at every moment. Nowhere on the way is the surface creased.',
    status: 'checked',
    source: {
      cite: 'Bednorz and Bednorz, Analytic sphere eversion using ruled surfaces',
      url: 'https://arxiv.org/abs/1711.10466',
    },
    test: 'is never creased or torn on the way',
  },
  {
    text: 'With twofold symmetry neither side is the outer one halfway: a quarter turn brings gold to where blue was.',
    status: 'checked',
    test: 'has no side that is the outer one: a quarter turn swaps the two',
  },
  {
    text: 'Somewhere on the way the surface must pass through one point four times. It cannot be avoided.',
    status: 'theorem',
    source: {
      cite: 'Hughes, Another proof that every eversion of the sphere has a quadruple point; first by Max and Banchoff',
      url: 'https://doi.org/10.2307/2374424',
    },
    test: 'has a point through which the surface passes four times',
  },
  {
    text: 'With threefold symmetry it goes through Boy’s surface, covered twice: a closed surface with only one side.',
    status: 'theorem',
    source: {
      cite: 'Bednorz and Bednorz, Analytic sphere eversion using ruled surfaces',
      url: 'https://arxiv.org/abs/1711.10466',
    },
  },
];
