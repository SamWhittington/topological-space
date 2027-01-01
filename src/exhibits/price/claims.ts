import type { Claim } from '../../shell/Claims';

const EUCLID = {
  cite: 'OpenAI, Euclidean geometry in the asymptotic spectrum of tensors, theorem 1.1, a preprint',
  url: 'https://github.com/openai/math/blob/main/preprints/Euclidean-geometry-in-the-asymptotic-spectrum-of-tensors-November-24-2026/paper.pdf',
};

export const CLAIMS: Claim[] = [
  {
    text: 'The shadow of a figure, averaged over all directions and multiplied by π/2, is half the way round it. For two people that is their distance.',
    status: 'checked',
    source: {
      cite: 'Bryant and Tupper, Diversities and the geometry of hypergraphs',
      url: 'https://arxiv.org/abs/1312.5408',
    },
    test: 'is the average shadow, so scaled that a wire costs its length',
  },
  {
    text: 'There is a fair way to price all tensors. Work that everyone does alone never raises the price, independent things add up, alternatives combine by a fixed rule, and a wire costs its length for each bit. Every such way, if it holds all over the plane, charges half the way round for a shared bit.',
    status: 'preprint',
    source: EUCLID,
  },
  {
    text: 'The preprint was written by an AI of OpenAI and has not been refereed, as far as we know on 1 January 2027. According to Feng the case of finitely many dimensions has a formal version in Lean, a proof checker; he reports no independent check of it.',
    status: 'observation',
    source: {
      cite: 'Feng, Arithmetic tensor geometry and the cost of sharing information, appendix, a preprint',
      url: 'https://arxiv.org/abs/2612.21913',
    },
  },
  {
    text: 'A copy for somebody inside the outline is free. A copy outside costs at most half the detour over that place.',
    status: 'checked',
    test: 'does not rise when someone inside the outline gets a copy',
  },
  {
    text: 'Three unit wires round the triangle can be made to carry nearly two shared bits, so the price 3/2 is reached in the limit of long words. It is less than any net of wires costs for one single bit, even the shortest one with a meeting point, √3.',
    status: 'checked',
    source: EUCLID,
    test: 'lies below what wires from person to person cost, and is at least the longest distance',
  },
];
