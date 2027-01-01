import type { Claim } from '../../shell/Claims';

const PAIRS = {
  cite: 'Bobenko, Hoffmann and Sageman-Furnas, Compact Bonnet pairs: isometric tori with the same curvatures',
  url: 'https://doi.org/10.1007/s10240-025-00159-z',
};

export const CLAIMS: Claim[] = [
  {
    text: 'Bonnet asked in 1867 whether a surface is known once all lengths on it are known, and at each point how much it bends on the average. For closed surfaces it took until 2021 to find the answer: no.',
    status: 'theorem',
    source: PAIRS,
  },
  {
    text: 'These two tori are the proof. To every point of the one belongs a point of the other. All lengths along them agree, and so does the mean curvature, which gives the colour.',
    status: 'checked',
    source: PAIRS,
    test: 'have the same lengths and the same mean curvature at every pair of points',
  },
  {
    text: 'Yet they are not the same torus moved, nor mirror images of one another. The two lights are at matching points, and the straight way between them is longer in one than in the other.',
    status: 'checked',
    test: 'are not one torus moved, nor its mirror image: straight distances differ',
  },
  {
    text: 'Both cut through themselves. Whether there are such twins that do not is not known.',
    status: 'conjecture',
    source: PAIRS,
  },
];
