import type { Claim } from '../../shell/Claims';

export const CLAIMS: Claim[] = [
  {
    text: 'This is a torus with one point taken out, curved alike everywhere like a saddle, and unrolled: every line in the disc is a loop on it, drawn over and over. Only loops that are pulled tight and do not cross themselves are shown. There is one for every fraction, negative ones and 0 included, and one more for 1/0.',
    status: 'theorem',
    source: {
      cite: 'Series, The geometry of Markoff numbers',
      url: 'https://doi.org/10.1007/BF03025802',
    },
    test: 'are there once for every fraction',
  },
  {
    text: 'Take the length L of each of these loops, and add up 1 / (1 + e^L) over all of them. The sum is a half, whichever such torus it is.',
    status: 'theorem',
    source: {
      cite: 'McShane, Simple geodesics and a series constant over Teichmuller space',
      url: 'https://doi.org/10.1007/s002220050235',
    },
    test: 'add up to a half, whatever the shape of the torus',
  },
  {
    text: 'The missing point shows at the rim again and again. Round it there are disks that none of these loops ever enters, though they come as near to them as one likes.',
    status: 'checked',
    test: 'keep out of the disks round the puncture, though they come as near as one likes',
  },
  {
    text: 'However small a patch of the surface, some spot in it is kept clear by all of these loops, infinitely many as they are.',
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
      cite: 'Mirzakhani, Simple geodesics and Weil–Petersson volumes …; Weil–Petersson volumes and intersection theory on the moduli space of curves',
      url: 'https://doi.org/10.1090/S0894-0347-06-00526-1',
    },
  },
];
