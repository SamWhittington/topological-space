import type { Claim } from '../../shell/Claims';

const ATG = {
  cite: 'OpenAI, Arithmetic tensor geometry, section 1.2, a preprint',
  url: 'https://github.com/openai/math/blob/main/preprints/Arithmetic-tensor-geometry-December-11-2026/paper.pdf',
};

export const CLAIMS: Claim[] = [
  {
    text: 'Set one person against the other two, and each table becomes a matrix. Its rank is d for both tables, whichever person is chosen.',
    status: 'checked',
    source: ATG,
    test: 'have the same rank, whoever is set against the other two',
  },
  {
    text: 'On the triangle with sides 1 the first table costs 3/2 · log₂ d. The second is a choice among three wires, and costs at most log₂(d − 1) + 3/2 · log₂ 3. From d = 25 on that is less, and the gap grows without end.',
    status: 'preprint',
    source: ATG,
    test: 'differ in price from 25 values on, and by as much as one likes',
  },
  {
    text: 'With two values the right table is the W state of physics. From many copies of it one gets back at most 0.918 shared bits for each, and as near to that as one likes.',
    status: 'theorem',
    source: {
      cite: 'Vrana and Christandl, Asymptotic entanglement transformation between W and GHZ states',
      url: 'https://arxiv.org/abs/1310.3244',
    },
    test: 'let everyone name the most if the three stand aside equally often',
  },
  {
    text: 'An average over cuts also charges a wire its length, but it does not add up for alternatives. Take a square, its two midlines as cuts, and two wires of one bit along two sides that meet. Multiply the two ranks and take the root: that gives √2 for each wire, and 3 for both as alternatives, not 2√2.',
    status: 'checked',
    source: {
      cite: 'OpenAI, Euclidean geometry in the asymptotic spectrum of tensors, section 1.1, a preprint',
      url: 'https://github.com/openai/math/blob/main/preprints/Euclidean-geometry-in-the-asymptotic-spectrum-of-tensors-November-24-2026/paper.pdf',
    },
    test: 'show why averages of ranks are no price: on a square two alternatives do not add up',
  },
];
