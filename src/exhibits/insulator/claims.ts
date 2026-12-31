import type { Claim } from '../../shell/Claims';

export const CLAIMS: Claim[] = [
  {
    text: 'To each momentum of an electron in this crystal belongs one point of the surface above. Its distance from the lamp, up or down, gives the two energies. While the lamp is not touched, no electron inside the crystal has an energy near zero, and none flows along a voltage.',
    status: 'checked',
    source: {
      cite: 'Qi, Wu and Zhang, Topological quantization of the spin Hall effect in two-dimensional paramagnetic semiconductors',
      url: 'https://doi.org/10.1103/PhysRevB.74.085308',
    },
    test: 'has the energies of its momenta',
  },
  {
    text: 'How often the surface wraps round the lamp is a whole number, the Chern number. No small change of the crystal can alter it: the surface would have to pass through the lamp.',
    status: 'checked',
    test: 'wraps the lamp as often as the Chern number of the states says',
  },
  {
    text: 'The light that a patch of the surface catches is, up to a factor of two, the Berry curvature of its momenta. Like that of any lamp, it falls off with the square of the distance.',
    status: 'theorem',
    source: {
      cite: 'Berry, Quantal phase factors accompanying adiabatic changes',
      url: 'https://doi.org/10.1098/rspa.1984.0023',
    },
  },
  {
    text: 'Where the surface wraps the lamp, waves run along the edge of the crystal, one way only. They go round whatever is in their way, as there is no wave that could come back.',
    status: 'checked',
    test: 'leads the wave round a notch, with nothing thrown back',
  },
  {
    text: 'The same whole numbers are why the Hall resistance of a cold thin layer in a strong magnet comes in steps, so exact that the unit of resistance is made with them.',
    status: 'observation',
    source: {
      cite: 'von Klitzing et al., 40 years of the quantum Hall effect',
      url: 'https://doi.org/10.1038/s42254-020-0209-1',
    },
  },
];
