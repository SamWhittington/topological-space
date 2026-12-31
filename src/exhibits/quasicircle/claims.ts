import type { Claim } from '../../shell/Claims';

const PEARLS = {
  cite: 'Mumford, Series and Wright, Indra’s Pearls',
  url: 'https://doi.org/10.1017/CBO9781107050051',
};

export const CLAIMS: Claim[] = [
  {
    text: 'Take the two maps chosen here, which keep angles and circles, and their inverses, and use them again and again in every order. The images of any point crowd towards one curve. For the first two maps here it is a round circle.',
    status: 'checked',
    source: PEARLS,
    test: 'start with a round circle, which is bent more and more',
  },
  {
    text: 'The curve parts the sphere into two sides, and each side is a torus with one puncture, unrolled. Bers proved that every pair of shapes for the two tori belongs to such a curve. Once it is fixed which loops on the one match which on the other, there is only one, up to maps that keep circles.',
    status: 'theorem',
    source: {
      cite: 'Bers, Simultaneous uniformization',
      url: 'https://doi.org/10.1090/S0002-9904-1960-10413-2',
    },
  },
  {
    text: 'At the end of the dial the curve touches itself in every piece of it, however small, and what it leaves free are round discs: the gasket of Apollonius. Its dimension is 1.3057, more than that of a line and less than that of a surface.',
    status: 'checked',
    source: {
      cite: 'McMullen, Hausdorff dimension and conformal dynamics III',
      url: 'https://doi.org/10.1353/ajm.1998.0031',
    },
    test: 'end at the gasket of Apollonius, whose dimension is 1.3057',
  },
  {
    text: 'Inside the ball is hyperbolic space. The sheet that hangs there is made of triangles whose corners lie infinitely far away. All such triangles have the same shape and size.',
    status: 'theorem',
    source: {
      cite: 'Thurston, The geometry and topology of three-manifolds, chapter 4',
      url: 'https://library.slmath.org/nonmsri/gt3m/PDF/4.pdf',
    },
  },
];
