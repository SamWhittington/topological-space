import type { Claim } from '../../shell/Claims';

export const CLAIMS: Claim[] = [
  {
    text: 'The 3-sphere is full of circles that never meet, one for each point of an ordinary sphere. Any two of them are linked, exactly once. Hopf found this in 1931, and with it that the 3-sphere can be wrapped round an ordinary sphere in a way that cannot be undone.',
    status: 'theorem',
    source: {
      cite: 'Hopf, Über die Abbildungen der dreidimensionalen Sphäre auf die Kugelfläche',
      url: 'https://doi.org/10.1007/BF01457962',
    },
    test: 'links every fibre with every other exactly once',
  },
  {
    text: 'Let one angle turn twice while the other turns three times, and all fibres but two become trefoil knots, each linked with each six times.',
    status: 'checked',
    test: 'links torus knots p q times',
  },
  {
    text: 'What you see is an image of the 3-sphere that keeps angles. As the sphere turns, circles swell, pass through infinity as straight lines, and come back.',
    status: 'checked',
    test: 'keeps angles, and takes circles through its centre to straight lines',
  },
  {
    text: 'Magnets do this too. In a hopfion the spins that point one way form a ring, and any two such rings are linked. Single ones have been made with a laser and seen under an electron microscope.',
    status: 'observation',
    source: {
      cite: 'Chen et al., Laser-induced nucleation of magnetic hopfions',
      url: 'https://doi.org/10.1038/s41567-026-03236-0',
    },
  },
];
