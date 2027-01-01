import type { Claim } from '../../shell/Claims';

const EUCLID = {
  cite: 'OpenAI, Euclidean geometry in the asymptotic spectrum of tensors, theorems 1.1 and 5.3, a preprint',
  url: 'https://github.com/openai/math/blob/main/preprints/Euclidean-geometry-in-the-asymptotic-spectrum-of-tensors-November-24-2026/paper.pdf',
};

export const CLAIMS: Claim[] = [
  {
    text: 'The shadow of a group, averaged over all directions and multiplied by π/2, is half the length of a band pulled tight round it. For two people that is their distance.',
    status: 'checked',
    source: {
      cite: 'Feng, Arithmetic tensor geometry and the cost of sharing information, section 3.3, a preprint; for the idea Bryant and Tupper, Diversities and the geometry of hypergraphs, example 10',
      url: 'https://arxiv.org/abs/2612.21913',
    },
    test: 'is the average shadow, so scaled that a wire costs its length',
  },
  {
    text: 'There is a fair way to price all tensors. Work that everyone does alone never raises the price, independent things add up, alternatives combine by a fixed rule, and a wire costs its length for each bit. Every such way, if it holds all over the plane, charges half the way round for a shared bit.',
    status: 'preprint',
    source: EUCLID,
  },
  {
    text: 'The preprint was written by an AI of OpenAI and has not been refereed, as far as we know on 1 January 2027. According to Feng the case of finitely many dimensions has a formal version in Lean, a proof checker. Feng reports no independent check of it.',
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
    text: 'Three wires of length 1 round the triangle that carry m bits each can be made to share nearly 2m bits when m is large. So the cost comes as near to the price 3/2 as one likes.',
    status: 'theorem',
    source: {
      cite: 'Feng, Arithmetic tensor geometry and the cost of sharing information, section 3.5, a preprint',
      url: 'https://arxiv.org/abs/2612.21913',
    },
  },
  {
    text: 'For one single bit a net of wires costs more than 3/2: on the triangle 2 from person to person, and √3 with a meeting point in the middle.',
    status: 'checked',
    test: 'lies below what wires from person to person cost, and is at least the longest distance',
  },
];
