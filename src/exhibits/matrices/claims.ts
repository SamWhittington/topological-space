import type { Claim } from '../../shell/Claims';

const OMEGA = {
  cite: 'OpenAI, The matrix multiplication exponent is nine fourths, a preprint',
  url: 'https://github.com/openai/math/blob/main/preprints/The-matrix-multiplication-exponent-is-nine-fourths-November-24-2026/paper.pdf',
};
const FENG = {
  cite: 'Feng, Arithmetic tensor geometry and the cost of sharing information, sections 6.1 to 6.3, a preprint',
  url: 'https://arxiv.org/abs/2612.21913',
};

export const CLAIMS: Claim[] = [
  {
    text: 'Strassen’s seven multiplications together put a bead into each of the 8 frames, and leave nothing in the other 56 places. No six of the seven do.',
    status: 'checked',
    test: 'leave just the eight products that are wanted, and none of the seven can be missed',
  },
  {
    text: 'They also work when the entries are matrices, as no product is ever turned round. So matrices with 2ᵏ rows need at most 7ᵏ multiplications.',
    status: 'checked',
    test: 'multiply large matrices block by block with seven to the power k multiplications',
  },
  {
    text: 'In the plane three wires cost exactly twice as much as a shared bit, wherever the three people stand. So the plane shows only that the exponent is at least 2.',
    status: 'checked',
    source: FENG,
    test: 'give the power 2 for every triangle of the plane',
  },
  {
    text: 'For three people whose ways all lead through one middle, with arms a, b and c, no fair price of a shared bit is below a + b + c − 1/(1/a + 1/b + 1/c). So the power is never above 9/4, and it is 9/4 only for equal arms.',
    status: 'preprint',
    source: FENG,
    test: 'never exceed 9/4 on a tripod, and reach it for equal arms only',
  },
  {
    text: 'The price for equal arms does exist, and so the exponent is 9/4. That methods come as near to 9/4 as one likes was shown shortly before, by several authors. Until 2026 the best power was 2.371. There is a formal version in Lean. As far as we know on 1 January 2027, no referee has approved the paper.',
    status: 'preprint',
    source: OMEGA,
  },
  {
    text: 'The exponent speaks of very large matrices. It gives no method for a matrix of a given size.',
    status: 'observation',
    source: FENG,
  },
];
