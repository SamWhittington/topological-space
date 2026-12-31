import type { Claim } from '../../shell/Claims';

export const CLAIMS: Claim[] = [
  {
    text: 'Take anti-de Sitter space, which is curved alike everywhere, and glue parts of it together. The result can be a black hole. No matter is needed, and nowhere is the curvature any different.',
    status: 'theorem',
    source: {
      cite: 'Åminneborg, Bengtsson, Holst and Peldán, Making anti-de Sitter black holes; the first, in three dimensions, is by Bañados, Teitelboim and Zanelli',
      url: 'https://arxiv.org/abs/gr-qc/9604005',
    },
  },
  {
    text: 'The horizon of this one is no sphere but a closed surface with two handles. Its area is 4π, in units of the curvature, whatever shape the surface has.',
    status: 'checked',
    test: 'has a horizon of the area 4 pi, whatever its shape',
  },
  {
    text: 'Outside, light takes the same paths as in hyperbolic space, so the shapes you see are exact; brightness is not. The horizon is infinitely high in this picture: light from there never comes.',
    status: 'checked',
    test: 'bends light outside exactly as hyperbolic space does',
  },
  {
    text: 'The frames of light are all equally hot. Those nearer to the horizon look cooler and redder, because clocks run slower there; those below you look hotter and bluer.',
    status: 'checked',
    test: 'slows clocks towards the horizon by any factor',
  },
];
