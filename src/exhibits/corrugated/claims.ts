import type { Claim } from '../../shell/Claims';

export const CLAIMS: Claim[] = [
  {
    text: 'Roll up a sheet of paper and glue two sides, and you have a tube. To glue the other two as well without stretching the paper is impossible, if the surface is to be curved in the usual way: every closed surface in space bulges somewhere, and paper cannot.',
    status: 'theorem',
    source: {
      cite: 'Borrelli, Jabrane, Lazarus and Thibert, Flat tori in three-dimensional space and convex integration',
      url: 'https://doi.org/10.1073/pnas.1118478109',
    },
  },
  {
    text: 'Yet it can be done with a surface that has a tangent plane everywhere, though no curvature. Nash proved it in 1954, to everyone’s surprise. One lays waves over a torus that is too small, finer waves over these, and so on without end.',
    status: 'theorem',
    source: {
      cite: 'Nash, C¹ isometric imbeddings; sharpened by Kuiper',
      url: 'https://doi.org/10.2307/1969840',
    },
  },
  {
    text: 'Here are the first three sets of waves: 10, 48 and 600 of them across the square. After these the lines along the square and across it are of the right length to within a hundredth.',
    status: 'checked',
    test: 'has all loops of the square at nearly their right length, though the round torus is far too short',
  },
  {
    text: 'From point to point lengths are still off by some per cent, as the dial says. More and finer waves would bring that down as far as one likes.',
    status: 'checked',
    source: {
      cite: 'Theillière, Convex integration theory without integration',
      url: 'https://doi.org/10.1007/s00209-021-02785-9',
    },
    test: 'comes nearer to flat with every set of waves',
  },
];
