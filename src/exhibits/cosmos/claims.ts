import type { Claim } from '../../shell/Claims';

const COSMOHEDRA = {
  cite: 'Arkani-Hamed, Figueiredo and Vazão, Cosmohedra',
  url: 'https://arxiv.org/abs/2412.19881',
};

export const CLAIMS: Claim[] = [
  {
    text: 'Let six particles meet, in a fixed order round a circle and in the simplest theory in which three lines join at a point. All ways in which it can happen without closed loops are the corners of one polytope, the associahedron, and the amplitude can be read off from its shape.',
    status: 'theorem',
    source: {
      cite: 'Arkani-Hamed, Bai, He and Yan, Scattering forms and the positive geometry of kinematics, color and the worldsheet',
      url: 'https://arxiv.org/abs/1711.09102',
    },
  },
  {
    text: 'A facet is a chord of the hexagon: the particles on one side of it join into one that crosses to the other side. The associahedron has nine, six pentagons and three squares.',
    status: 'checked',
    test: 'start as the associahedron: six pentagons and three squares',
  },
  {
    text: 'For the same theory in an expanding universe, one asks for the wave function of the universe, whose square says how likely each state is. A finer polytope, found in 2024, rules it: shave every edge and corner of the first, and there is the cosmohedron, with 44 facets and 72 corners.',
    status: 'checked',
    source: COSMOHEDRA,
    test: 'become the cosmohedron as soon as they are cut: 44 facets, 114 edges, 72 corners',
  },
  {
    text: 'Structures like these have also been found behind the amplitudes of gluons and pions. How far that goes is open.',
    status: 'conjecture',
    source: COSMOHEDRA,
  },
];
