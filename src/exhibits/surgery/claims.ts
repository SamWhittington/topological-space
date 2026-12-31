import type { Claim } from '../../shell/Claims';

const THURSTON = {
  cite: 'Thurston, The geometry and topology of three-manifolds, chapter 4',
  url: 'https://library.slmath.org/nonmsri/gt3m/PDF/4.pdf',
};

export const CLAIMS: Claim[] = [
  {
    text: 'Cut a tunnel along a knot and fill it again with a twist: that is Dehn surgery. Every closed 3-manifold that can be oriented is made so, from some link in the 3-sphere.',
    status: 'theorem',
    source: {
      cite: 'Lickorish, A representation of orientable combinatorial 3-manifolds; Wallace',
      url: 'https://doi.org/10.2307/1970373',
    },
  },
  {
    text: 'For the figure-eight knot all slopes but ten give a hyperbolic space. The ten are ∞, 0, and 1 to 4 with either sign.',
    status: 'theorem',
    source: THURSTON,
    test: 'is hyperbolic for every slope but ten',
  },
  {
    text: 'No hyperbolic 3-manifold with one cusp has more than ten such exceptions.',
    status: 'theorem',
    source: {
      cite: 'Lackenby and Meyerhoff, The maximal number of exceptional Dehn surgeries',
      url: 'https://arxiv.org/abs/0808.1176',
    },
  },
  {
    text: 'Filling always loses volume. The farther out the slope, the less it loses, and the space of the knot is the limit.',
    status: 'theorem',
    source: THURSTON,
    test: 'only ever loses volume',
  },
  {
    text: 'Between the whole slopes the space is hyperbolic too, but round the core it does not close up smoothly.',
    status: 'theorem',
    source: THURSTON,
  },
];
