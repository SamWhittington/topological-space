import type { Claim } from '../../shell/Claims';

const ABC = {
  cite: 'OpenAI, The abc conjecture, section 1.4, a preprint, which has this from older work of Mason and Stothers',
  url: 'https://github.com/openai/math/blob/main/preprints/The-abc-conjecture-December-11-2026/paper.pdf',
};

export const CLAIMS: Claim[] = [
  {
    text: 'If f + g = h are polynomials without a common root and not all constant, then the largest of the three degrees is less than the number of different roots of all three. Our program agrees for thousands of sums.',
    status: 'theorem',
    source: ABC,
    test: 'have a degree less than the number of their different roots, for thousands of sums',
  },
  {
    text: 'In the sums shown here the roots are known exactly, and so is how often each counts.',
    status: 'checked',
    test: 'have the roots that are drawn, each as often as it is drawn',
  },
  {
    text: 'A root that counts r times is a root of W at least r − 1 times. In the sums shown here it is so exactly, and W has no other roots.',
    status: 'checked',
    test: 'give W just the beads above the first of each tower',
  },
  {
    text: 'A rule for whole numbers that obeys the product rule and adds up is 0 for every number.',
    status: 'theorem',
    source: {
      cite: 'Feng, Arithmetic tensor geometry and the cost of sharing information, section 7.2, a preprint',
      url: 'https://arxiv.org/abs/2612.21913',
    },
  },
];
