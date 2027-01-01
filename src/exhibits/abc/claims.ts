import type { Claim } from '../../shell/Claims';

const ABC = {
  cite: 'OpenAI, The abc conjecture, a preprint',
  url: 'https://github.com/openai/math/blob/main/preprints/The-abc-conjecture-December-11-2026/paper.pdf',
};
const CHECKS = {
  cite: 'Sutherland, Verification files for a Lean proof of the ABC conjecture',
  url: 'https://math.mit.edu/~drew/abc/',
};

export const CLAIMS: Claim[] = [
  {
    text: 'For c below 100,000 there are 418 triples without a common divisor in which c is larger than the product of the primes. In 6 of them it is larger than the power 1.4 of it.',
    status: 'checked',
    test: 'has as many triples of high quality as the published tables say',
  },
  {
    text: 'With the exponent 1 there are infinitely many above any bound: take 1 + (9^m − 1) = 9^m, where m is 1, 2, 4, 8 and so on. The middle number holds more and more twos.',
    status: 'theorem',
    source: ABC,
    test: 'beats every bound with the exponent one: 3^(2^j) - 1 holds more and more twos',
  },
  {
    text: 'The abc conjecture says: for any exponent above 1, however little, only finitely many triples lie above. In December 2026 OpenAI posted a proof that uses arithmetic tensor geometry. Sutherland reports that a formal version passed the Lean proof checker, which does not vouch for the written paper. As far as we know on 1 January 2027, no referee has approved it.',
    status: 'preprint',
    source: CHECKS,
  },
  {
    text: 'The same geometry is used in posted proofs of the extended Riemann hypothesis, of Schanuel’s conjecture and of more. These too are preprints. Formal versions of these two have been checked by others; for Schanuel’s conjecture one of the full checks was still running when Feng wrote.',
    status: 'observation',
    source: {
      cite: 'Feng, Arithmetic tensor geometry and the cost of sharing information, appendix, a preprint',
      url: 'https://arxiv.org/abs/2612.21913',
    },
  },
  {
    text: 'Matrix multiplication is three wires round a triangle, and a method with r products makes them out of one shared choice among r. So every fair price gives a bound on how fast matrices can be multiplied. Triangles in the plane show only that the exponent is at least 2. A space shaped like a tripod enters the proof, in another of these preprints, that it is 9/4.',
    status: 'preprint',
    source: {
      cite: 'OpenAI, The matrix multiplication exponent is nine fourths, section 1.3, a preprint',
      url: 'https://github.com/openai/math/blob/main/preprints/The-matrix-multiplication-exponent-is-nine-fourths-November-24-2026/paper.pdf',
    },
  },
];
