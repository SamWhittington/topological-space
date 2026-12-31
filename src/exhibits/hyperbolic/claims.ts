import type { Claim } from '../../shell/Claims';

const DEVICE = {
  cite: 'Xu et al., A scalable superconducting circuit framework for emulating physics in hyperbolic space',
  url: 'https://arxiv.org/abs/2510.23827',
};

export const CLAIMS: Claim[] = [
  {
    text: 'These lattices have been built. The golden sites are microwave resonators on a superconducting chip, 48 or 56 of them, joined as here. A photon hops from each to its neighbours.',
    status: 'observation',
    source: DEVICE,
    test: 'have the sites and couplings of the devices',
  },
  {
    text: 'All links are equally long. They look shorter towards the rim because no picture in flat space can hold a hyperbolic plane at its true size.',
    status: 'checked',
    test: 'have links of one length, though the picture shows them ever smaller',
  },
  {
    text: 'However large a piece you take, more than half of its sites lie on its rim. In a flat honeycomb that share shrinks to nothing. Physics here is ruled by the edge.',
    status: 'checked',
    test: 'are mostly rim, however large the piece',
  },
  {
    text: 'Put the sites on the links of the octagons, and strike a ring with signs that alternate: at every neighbour the waves cancel, and the photon stays there for good.',
    status: 'checked',
    source: DEVICE,
    test: 'never leaves a ring of alternating signs where the sites sit on the links',
  },
];
