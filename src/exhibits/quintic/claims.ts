import type { Claim } from '../../shell/Claims';

export const CLAIMS: Claim[] = [
  {
    text: 'If superstring theory is right, there are six dimensions more than we see. They could be rolled up, too small to notice, into a Calabi–Yau space. The best known of these is the quintic, given by an equation of degree five.',
    status: 'conjecture',
    source: {
      cite: 'Candelas, Horowitz, Strominger and Witten, Vacuum configurations for superstrings',
      url: 'https://doi.org/10.1016/0550-3213(85)90602-9',
    },
  },
  {
    text: 'Six dimensions cannot be drawn. This is a slice of two, the solutions of z⁵ + w⁵ = 1, in four dimensions, of which you see three at a time.',
    status: 'checked',
    source: {
      cite: 'Hanson, A construction for computer visualization of certain complex curves',
      url: 'https://homes.luddy.indiana.edu/hansona/papers/CP2-94.pdf',
    },
    test: 'every point solves the equation',
  },
  {
    text: 'For the degree n it is made of n × n petals. Closed up at infinity it is a surface with (n − 1)(n − 2) / 2 handles, which for the quintic is six.',
    status: 'checked',
    test: 'its patches fit together, and close up to a surface of the genus given',
  },
  {
    text: 'That such spaces carry a metric that solves Einstein’s equations without matter was Calabi’s conjecture, and Yau proved it. For the quintic no formula for it is known, only approximations by computer.',
    status: 'theorem',
    source: {
      cite: 'Yau, On the Ricci curvature of a compact Kähler manifold and the complex Monge–Ampère equation',
      url: 'https://doi.org/10.1002/cpa.3160310304',
    },
  },
];
