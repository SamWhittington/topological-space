import type { Claim } from '../../shell/Claims';

export const CLAIMS: Claim[] = [
  {
    text: 'This is a torus with one point taken out, unrolled: every line in the disc is a loop on it, drawn over and over. Only loops that do not cross themselves are shown. There is one for every fraction.',
    status: 'checked',
    test: 'are there once for every fraction',
  },
  {
    text: 'Take the length L of each of these loops, and add up 1 / (1 + e^L) over all of them. The sum is a half, whatever shape the torus has.',
    status: 'theorem',
    source: {
      cite: 'McShane, Simple geodesics and a series constant over Teichmuller space',
      url: 'https://doi.org/10.1007/s002220050235',
    },
    test: 'add up to a half, whatever the shape of the torus',
  },
  {
    text: 'Round the missing point, which lies at the rim, there are disks that none of these loops ever enters, though they come as near to them as one likes.',
    status: 'checked',
    test: 'keeps out of the disks round the puncture, though it comes as near as one likes',
  },
  {
    text: 'All such loops together, infinitely many, still leave almost all of the surface untouched.',
    status: 'theorem',
    source: {
      cite: 'Birman and Series, Geodesics with bounded intersection number on surfaces are sparsely distributed',
      url: 'https://doi.org/10.1016/0040-9383(85)90056-4',
    },
  },
  {
    text: 'From sums like McShane’s Mirzakhani found the volumes of the spaces of all hyperbolic surfaces, and from these a new proof of a conjecture of Witten’s on gravity in two dimensions.',
    status: 'theorem',
    source: {
      cite: 'Mirzakhani, Simple geodesics and Weil–Petersson volumes of moduli spaces of bordered Riemann surfaces',
      url: 'https://doi.org/10.1007/s00222-006-0013-2',
    },
  },
];
