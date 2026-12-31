import type { Claim } from '../../shell/Claims';

export const CLAIMS: Claim[] = [
  {
    text: 'If gravity inside the ball is the same thing as a quantum theory on its edge, then how strongly a region of the edge is entangled with the rest is the area of the smallest surface inside that ends on its rim, divided by 4G.',
    status: 'conjecture',
    source: {
      cite: 'Ryu and Takayanagi, Holographic derivation of entanglement entropy from AdS/CFT',
      url: 'https://arxiv.org/abs/hep-th/0603001',
    },
  },
  {
    text: 'For two regions there are two ways to span such a surface: apart, or joined by a tube. Nature takes the smaller. At a distance of 0.877 radii of curvature it jumps from one to the other, and beyond 1.002 no tube can join them.',
    status: 'checked',
    source: {
      cite: 'Krtouš and Zelnikov, Minimal surfaces and entanglement entropy in anti-de Sitter space',
      url: 'https://arxiv.org/abs/1406.7659',
    },
    test: 'jump at the distance that is known, and join nothing beyond another',
  },
  {
    text: 'What the joined surface saves in area says how much the two regions know of each other. After the jump it is nothing, to the accuracy of this rule.',
    status: 'theorem',
    source: {
      cite: 'Headrick, Entanglement Rényi entropies in holographic theories',
      url: 'https://arxiv.org/abs/1006.0047',
    },
  },
  {
    text: 'One dimension lower, with two stretches of a line, the surfaces are curves, and they jump where the cross-ratio of the four ends is a half.',
    status: 'checked',
    test: 'jump for two intervals of a line where the cross-ratio is a half',
  },
];
