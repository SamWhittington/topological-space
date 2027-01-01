import type { Claim } from '../../shell/Claims';

export const CLAIMS: Claim[] = [
  {
    text: 'A Calabi–Yau space can change its shape until a 3-sphere in it has shrunk to a point. Near there it looks like z₁² + z₂² + z₃² + z₄² = 0, the conifold.',
    status: 'theorem',
    source: {
      cite: 'Candelas and de la Ossa, Comments on conifolds',
      url: 'https://doi.org/10.1016/0550-3213(90)90577-Z',
    },
  },
  {
    text: 'With a number e in place of 0 the sharp point is gone: in the middle stands a 3-sphere with the radius √e. On the left half of the dial both horns are slices of that space, and each circle in them stands for a sphere.',
    status: 'checked',
    test: 'the slices solve the equation of the conifold, and circles in them have the radii of the spheres',
  },
  {
    text: 'The point can also be opened the other way, by a 2-sphere. What comes out is another space, though far from the middle nothing has changed. The right half of the dial is a plan of it, not a slice.',
    status: 'theorem',
    source: {
      cite: 'Candelas and de la Ossa, Comments on conifolds',
      url: 'https://doi.org/10.1016/0550-3213(90)90577-Z',
    },
  },
  {
    text: 'For Einstein’s theory the point is the end: there the curvature is infinite. In string theory a charged black hole, a membrane wrapped round the 3-sphere, loses its mass just there. If several 3-spheres that depend on one another shrink together, physics can go on smoothly to the other side.',
    status: 'conjecture',
    source: {
      cite: 'Strominger, Massless black holes and conifolds in string theory; Greene, Morrison and Strominger',
      url: 'https://arxiv.org/abs/hep-th/9504145',
    },
  },
];
