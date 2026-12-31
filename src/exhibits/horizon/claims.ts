import type { Claim } from '../../shell/Claims';

export const CLAIMS: Claim[] = [
  {
    text: 'This is de Sitter space: what Einstein’s equations give for a universe with a positive cosmological constant and nothing else that counts. Its galaxies rest, and the space between them grows by the same share in every span of time.',
    status: 'theorem',
    source: {
      cite: 'Spradlin, Strominger and Volovich, Les Houches lectures on de Sitter space',
      url: 'https://arxiv.org/abs/hep-th/0110007',
    },
  },
  {
    text: 'A galaxy farther off than one Hubble radius now is lost: light that you send today will never reach it. Yet you go on seeing its past, ever redder, ever slower, and never the moment at which it crossed that line.',
    status: 'checked',
    test: 'light sent now never reaches a galaxy beyond the Hubble radius',
  },
  {
    text: 'Light is stretched on its way as space is. The light of a hot body stays that of a hot body, only cooler, so every colour here follows from Planck’s law. Brightness is compressed as on a photograph, or most of the sky would be black.',
    status: 'checked',
    test: 'stretches light as the frequencies in five dimensions say',
  },
  {
    text: 'In 1998 distant supernovae showed that our universe grows ever faster. If dark energy is a cosmological constant, this is our future. Whether it is constant is being tested now: a survey of galaxies, taken together with the cosmic microwave background and supernovae, hints that it weakens.',
    status: 'observation',
    source: {
      cite: 'DESI DR2 results II; the discovery is due to Riess et al. and Perlmutter et al.',
      url: 'https://arxiv.org/abs/2503.14738',
    },
  },
];
