import type { Claim } from '../../shell/Claims';

const ADELIC = {
  cite: 'OpenAI, Adelic comparison for tensors and Hodge filtrations, theorem 1.1, a preprint',
  url: 'https://github.com/openai/math/blob/main/preprints/Adelic-comparison-for-tensors-and-Hodge-filtrations-December-11-2026/paper.pdf',
};

export const CLAIMS: Claim[] = [
  {
    text: 'The size of a whole number at a prime p is 1 divided by the highest power of p in it. The product of all its sizes, at every prime and the ordinary one, is 1.',
    status: 'checked',
    test: 'balance exactly for a single number: the product of all its sizes is one',
  },
  {
    text: 'For any table of fractions that is not all zero, a price can be given to every place. The differences from the common price, averaged and added up, are never negative. And none of these prices exceeds the common one by more than λ times the logarithm of the table’s size at that place.',
    status: 'preprint',
    source: ADELIC,
  },
  {
    text: 'For the diagonal tables here the rules fix these prices, and we compute them by formulas. In thousands of cases the sum was never negative.',
    status: 'checked',
    source: ADELIC,
    test: 'never add up to less than nothing, and lie under their ceilings',
  },
  {
    text: 'Modulo p a row is lost as soon as p divides its number, and the rank cannot tell p from p². The price can: for 1 and p^m it is log(1 + p^(−λm)).',
    status: 'checked',
    source: ADELIC,
    test: 'see how often a prime divides, where the rank sees only whether it does',
  },
  {
    text: 'The paper is a preprint by an AI of OpenAI. We know of no referee’s report and of no check by a proof checker for this theorem itself, as of 1 January 2027.',
    status: 'observation',
    source: {
      cite: 'Feng, Arithmetic tensor geometry and the cost of sharing information, appendix, a preprint',
      url: 'https://arxiv.org/abs/2612.21913',
    },
  },
];
