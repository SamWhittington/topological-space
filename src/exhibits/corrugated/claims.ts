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
    text: 'Yet it can be done with a surface that has a tangent plane everywhere, but is too rough for its curvature to be measured. Nash found the way in 1954, to everyone’s surprise, and Kuiper made it work in space a year later. One lays waves over a torus that is too small, finer waves over these, and so on without end.',
    status: 'theorem',
    source: {
      cite: 'Nash, C¹ isometric imbeddings; Kuiper, On C¹-isometric imbeddings',
      url: 'https://doi.org/10.1016/S1385-7258(55)50075-8',
    },
  },
  {
    text: 'Here are the first three sets of waves: 10, 48 and 600 of them along one side. The finest are shown only in the light, not in the shape; the numbers count them. After these the lines along the square and across it are of the right length to within a hundredth.',
    status: 'checked',
    test: 'has all loops of the square at nearly their right length, though the round torus is far too short',
  },
  {
    text: 'From point to point lengths are still off, in the worst direction, by 7% on average and by up to a quarter or so in places. More and finer waves would bring that down as far as one likes.',
    status: 'checked',
    source: {
      cite: 'Theillière, Convex integration theory without integration',
      url: 'https://doi.org/10.1007/s00209-021-02785-9',
    },
    test: 'comes nearer to flat as waves are laid over waves',
  },
];
