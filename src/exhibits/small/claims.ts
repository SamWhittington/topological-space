import type { Claim } from '../../shell/Claims';

const FENG = 'https://arxiv.org/abs/2612.21913';
const ATG = {
  cite: 'OpenAI, Arithmetic tensor geometry, theorem 1.1 and corollary 1.2, a preprint',
  url: 'https://github.com/openai/math/blob/main/preprints/Arithmetic-tensor-geometry-December-11-2026/paper.pdf',
};

export const CLAIMS: Claim[] = [
  {
    text: 'Every row of this table is the one above it divided by 2^q, so its rank is one. Drop what is less than a half and what is divisible by 2^q, and the identity is left, whose rank is the number of its rows.',
    status: 'checked',
    source: {
      cite: 'for two rows: Feng, Arithmetic tensor geometry and the cost of sharing information, section 4.2, a preprint',
      url: FENG,
    },
    test: 'has rank one, and reads as the identity when both kinds of small are dropped',
  },
  {
    text: 'If a table differs from the identity by even numbers only, its rank is full: modulo 2 it is the identity, so its determinant is odd. To hide a rank it takes fractions as well.',
    status: 'checked',
    test: 'keeps full rank if it differs from the identity by even numbers only',
  },
  {
    text: 'If rounding changes the table as a whole only a little, then with b binary places behind the point and q digits kept before it at least about the share q / (q + b) of the rank is left. For large q this table reaches the bound: each row that it saves costs q more places.',
    status: 'preprint',
    source: {
      cite: 'Feng, Arithmetic tensor geometry and the cost of sharing information, section 4.3, which sharpens theorem 2.1 of OpenAI, both preprints',
      url: FENG,
    },
    test: 'pays for each lost row with binary places, just as much as the theorem asks',
  },
  {
    text: 'The determinant of the table with its whole turns taken out is a multiple of 2 to the power q(r − 1) − b, and at most (1 + e) to the power r, where e is the relative size of what rounding takes away. For the sizes shown here, with 3 digits or more, this leaves room only from b = q(r − 1) on, which our table needs.',
    status: 'checked',
    source: {
      cite: 'Feng, Arithmetic tensor geometry and the cost of sharing information, section 4.3, a preprint',
      url: FENG,
    },
    test: 'has a determinant that its twos hold up and its size holds down',
  },
  {
    text: 'A preprint states the same for the price. If b is small against q and the error in size goes to zero, then for many copies both kinds of error together save nothing: a shared bit still costs half the way round.',
    status: 'preprint',
    source: ATG,
  },
];
