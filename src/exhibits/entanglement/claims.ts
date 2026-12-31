import type { Claim } from '../../shell/Claims';

export const CLAIMS: Claim[] = [
  {
    text: 'If gravity inside the ball is the same thing as a quantum theory on its edge, and nothing changes in time, then how strongly a region of the edge is entangled with the rest is, very nearly, the area of the smallest surface inside that ends on its rim, divided by 4G.',
    status: 'conjecture',
    source: {
      cite: 'Ryu and Takayanagi, Holographic derivation of entanglement entropy from AdS/CFT',
      url: 'https://arxiv.org/abs/hep-th/0603001',
    },
  },
  {
    text: 'Two round regions can be spanned in two ways: by two separate sheets, or by a tube. The smaller counts. When the sheets are 0.877 radii of curvature apart it jumps from one to the other, and beyond 1.002 no tube can join them.',
    status: 'checked',
    source: {
      cite: 'Krtouš and Zelnikov, Minimal surfaces and entanglement entropy in anti-de Sitter space',
      url: 'https://arxiv.org/abs/1406.7659',
    },
    test: 'jump at the distance that is known, and join nothing beyond another',
  },
  {
    text: 'By the same rule, what the joined surface saves in area says how much the two regions know of each other. Beyond the jump that is nothing, to the accuracy of the rule.',
    status: 'conjecture',
    source: {
      cite: 'Headrick, Entanglement Rényi entropies in holographic theories',
      url: 'https://arxiv.org/abs/1006.0047',
    },
  },
  {
    text: 'One dimension lower, with two stretches of a line, the surfaces are curves, and they jump where the two lengths multiplied equal the gap times the whole length.',
    status: 'checked',
    test: 'jump for two intervals of a line where the cross-ratio is a half',
  },
];
