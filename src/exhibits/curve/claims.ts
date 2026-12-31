import type { Claim } from '../../shell/Claims';

const COHOMOLOGY = {
  cite: 'Bachman, Schleimer and Segerman, Cohomology fractals, Cannon–Thurston maps, and the geodesic flow',
  url: 'https://arxiv.org/abs/2010.05840',
};

export const CLAIMS: Claim[] = [
  {
    text: 'The space round the figure-eight knot is a stack of surfaces: a torus with one puncture, carried round a circle and glued to itself after a stretch one way and a squeeze the other. The colour of a direction says how many floors you climb if you go that way.',
    status: 'theorem',
    source: {
      cite: 'Jørgensen, Compact 3-manifolds of constant negative curvature fibering over the circle',
      url: 'https://doi.org/10.2307/1971158',
    },
  },
  {
    text: 'Round every edge the climbs add up to nothing, and there is only one way to have that, up to scale and to where each tetrahedron counts from.',
    status: 'checked',
    test: 'climbs nothing in all on the way round an edge',
  },
  {
    text: 'Unrolled, one such surface is a disc whose edge runs through every point of the sphere at infinity: a curve that fills the sphere.',
    status: 'theorem',
    source: {
      cite: 'Bowditch, The Cannon–Thurston map for punctured-surface groups; Cannon and Thurston, without punctures',
      url: 'https://doi.org/10.1007/s00209-006-0012-4',
    },
  },
  {
    text: 'Gold lies above the surface you set out from, blue below. The farther you look, the more finely the border between them folds, as the curve does.',
    status: 'theorem',
    source: COHOMOLOGY,
  },
];
