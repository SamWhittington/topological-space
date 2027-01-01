import type { Claim } from '../../shell/Claims';

const PAIRS = {
  cite: 'Bobenko, Hoffmann and Sageman-Furnas, Compact Bonnet pairs: isometric tori with the same curvatures',
  url: 'https://doi.org/10.1007/s10240-025-00159-z',
};

export const CLAIMS: Claim[] = [
  {
    text: 'Bonnet asked in 1867 whether a surface is known once all lengths on it are known, and at each point how much it bends on the average. For closed surfaces it took until 2021 to find the answer: not always.',
    status: 'theorem',
    source: PAIRS,
  },
  {
    text: 'These two tori are an example, found by computer; the proof is in the paper. To every point of the one belongs a point of the other. All lengths along them agree, and so does the mean curvature, which gives the colour.',
    status: 'checked',
    source: PAIRS,
    test: 'have the same lengths and the same mean curvature at every pair of points',
  },
  {
    text: 'Yet no motion and no mirror takes one to the other: one is more spread out. The two lights are at matching points, and the straight way between them is mostly not the same length in both.',
    status: 'checked',
    test: 'are not one torus moved, nor its mirror image: one is more spread out',
  },
  {
    text: 'Both cut through themselves. Whether there are such twins that do not is not known.',
    status: 'conjecture',
    source: PAIRS,
  },
];
