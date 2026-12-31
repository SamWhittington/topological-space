import type { Claim } from '../../shell/Claims';

export const CLAIMS: Claim[] = [
  {
    text: 'This is anti-de Sitter space: what Einstein’s equations give for empty space with a negative cosmological constant. At every moment space is hyperbolic. Its cells are all dodecahedra of one size with right angles, and its edge is infinitely far away.',
    status: 'checked',
    test: 'has edges that are all as long, and four right angles round each',
  },
  {
    text: 'Yet light gets there in finite time. If the edge sends it back, it returns to where it set out: after half a turn of time it meets at the opposite point, and after a whole turn at its own.',
    status: 'checked',
    test: 'lets light reach the edge in finite time',
  },
  {
    text: 'Whatever is thrown from one point meets again at one point, however fast and in whatever direction it was thrown. Slow sparks turn back near and fast ones far out, and all arrive together.',
    status: 'checked',
    test: 'brings together again at one point, after the time π, whatever is thrown from one',
  },
  {
    text: 'Gravity in here may be the same thing, in every detail, as a theory without gravity that lives on the edge alone. This has passed many checks by calculation and none by experiment, and it is not proved.',
    status: 'conjecture',
    source: {
      cite: 'Maldacena, The large N limit of superconformal field theories and supergravity',
      url: 'https://arxiv.org/abs/hep-th/9711200',
    },
  },
];
