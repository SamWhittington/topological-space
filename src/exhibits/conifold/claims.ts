import type { Claim } from '../../shell/Claims';

export const CLAIMS: Claim[] = [
  {
    text: 'Some Calabi–Yau spaces can change their shape until a 3-sphere in them has shrunk to a point. Near there they look like z₁² + z₂² + z₃² + z₄² = 0, with complex numbers z: the conifold. For Einstein’s theory that point is the end, for there the curvature is infinite.',
    status: 'theorem',
    source: {
      cite: 'Candelas and de la Ossa, Comments on conifolds',
      url: 'https://doi.org/10.1016/0550-3213(90)90577-Z',
    },
  },
  {
    text: 'With a number e in place of 0 the sharp point is gone: in the middle stands a 3-sphere, with the radius √e as measured in the z’s. On the left half of the dial both pairs of horns are slices of that space, and each circle in them stands for a sphere.',
    status: 'checked',
    test: 'the slices solve the equation of the conifold, and circles in them have the radii of the spheres',
  },
  {
    text: 'The point can also be opened the other way, by a 2-sphere. What comes out is another space, though far from the middle almost nothing has changed. The right half of the dial is a plan of it, not a slice.',
    status: 'theorem',
    source: {
      cite: 'Candelas and de la Ossa, Comments on conifolds',
      url: 'https://doi.org/10.1016/0550-3213(90)90577-Z',
    },
  },
  {
    text: 'In one kind of string theory it is not the end. A charged black hole, a brane of three dimensions wrapped round the 3-sphere, loses its mass just there, and with it counted in, nothing becomes infinite.',
    status: 'conjecture',
    source: {
      cite: 'Strominger, Massless black holes and conifolds in string theory',
      url: 'https://arxiv.org/abs/hep-th/9504090',
    },
  },
  {
    text: 'If several 3-spheres that depend on one another shrink together, physics can go on smoothly to the other side, into a space with other holes.',
    status: 'conjecture',
    source: {
      cite: 'Greene, Morrison and Strominger, Black hole condensation and the unification of string vacua',
      url: 'https://arxiv.org/abs/hep-th/9504145',
    },
  },
];
