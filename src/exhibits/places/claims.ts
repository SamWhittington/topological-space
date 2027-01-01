import type { Claim } from '../../shell/Claims';

const ADELIC = {
  cite: 'OpenAI, Adelic comparison for tensors and Hodge filtrations, theorem A.1, a preprint',
  url: 'https://github.com/openai/math/blob/main/preprints/Adelic-comparison-for-tensors-and-Hodge-filtrations-December-11-2026/paper.pdf',
};

export const CLAIMS: Claim[] = [
  {
    text: 'The size of a whole number above zero at a prime p is 1 divided by the highest power of p in it. The product of all its sizes, at every prime and the ordinary one, is 1.',
    status: 'checked',
    test: 'balance exactly for a single number: the product of all its sizes is one',
  },
  {
    text: 'For any table of fractions that is not all zero, every place has prices of its own, drawn at random by a fixed law. Take the average difference from the common price at each place, and add up over all places: the sum is never negative. And none of these prices exceeds the common one by more than λ times the logarithm of the table’s size at that place. The theorem is stated for number fields that do not fit into the real numbers; fractions are covered when √−1 is added to them.',
    status: 'preprint',
    source: ADELIC,
  },
  {
    text: 'For the diagonal tables here, with their two indices one apart, the rules fix these prices, and nothing is left to chance. The sum is then at least λ/2 times the logarithm of the rank, and equal numbers reach this. That follows from convexity, and thousands of cases agree.',
    status: 'checked',
    source: ADELIC,
    test: 'never add up to less than nothing, and lie under their ceilings',
  },
  {
    text: 'What is lost at all places together, and what is left over, add up to λ times the height. The height does not change if all entries are multiplied by the same number.',
    status: 'checked',
    source: ADELIC,
    test: 'lose at all places together what the height allows and the balance does not keep',
  },
  {
    text: 'Modulo p a row is lost as soon as p divides its number, and the rank cannot tell p from p². The price can: for 1 and p^m it is log(1 + p^(−λm)).',
    status: 'checked',
    source: ADELIC,
    test: 'see how often a prime divides, where the rank sees only whether it does',
  },
  {
    text: 'The paper is a preprint by an AI of OpenAI. OpenAI’s list of statements for the proof checker leaves general comparisons of tensors out. We know of no referee’s report on this theorem, and of no check of it by itself, as of 1 January 2027.',
    status: 'observation',
    source: {
      cite: 'OpenAI, Arithmetic tensor geometry, periods and transcendence, the scope of the formal version',
      url: 'https://github.com/openai/math/blob/main/lean/docs/382.md',
    },
  },
];
