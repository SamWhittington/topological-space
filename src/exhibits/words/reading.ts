/** Where to read on, and after which chapters. */
export interface Reading {
  title: string;
  url: string;
  parts: { where: string; after: string[]; what: string }[];
}

const MATH = 'https://github.com/openai/math/blob/main/preprints';
export const READING: Reading[] = [
  {
    title: 'Start here: Feng, Arithmetic tensor geometry and the cost of sharing information',
    url: 'https://arxiv.org/abs/2612.21913',
    parts: [
      {
        where: 'Sections 1 to 3',
        after: ['stencils', 'price', 'rules'],
        what: 'Sharing a bit, the rules, and the geometry. The closest to this course.',
      },
      {
        where: 'Sections 4.1 to 4.5',
        after: ['tables', 'small'],
        what: 'The two kinds of error, the determinant, and the table whose ranks tell nothing.',
      },
      {
        where: 'Sections 5.1 to 5.7',
        after: ['places'],
        what: 'The product formula, heights, and the comparison across places.',
      },
      {
        where: 'Sections 6.1 to 6.3',
        after: ['matrices'],
        what: 'Strassen’s seven products and the tripod.',
      },
      {
        where: 'Sections 7.1 to 7.5',
        after: ['roots', 'abc'],
        what: 'The polynomial case and the idea of the proof.',
      },
    ],
  },
  {
    title: 'OpenAI, Euclidean geometry in the asymptotic spectrum of tensors',
    url: `${MATH}/Euclidean-geometry-in-the-asymptotic-spectrum-of-tensors-November-24-2026/paper.pdf`,
    parts: [
      {
        where: 'Sections 1 and 5',
        after: ['price', 'rules'],
        what: 'The theorem on half the way round, with the hexagon in the proof of theorem 5.3.',
      },
    ],
  },
  {
    title: 'OpenAI, The matrix multiplication exponent is nine fourths',
    url: `${MATH}/The-matrix-multiplication-exponent-is-nine-fourths-November-24-2026/paper.pdf`,
    parts: [
      {
        where: 'Sections 1.1 to 1.3, and proposition 8.1',
        after: ['matrices'],
        what: 'Three wires and a shared label, and the price on a tripod.',
      },
    ],
  },
  {
    title: 'OpenAI, Arithmetic tensor geometry',
    url: `${MATH}/Arithmetic-tensor-geometry-December-11-2026/paper.pdf`,
    parts: [
      {
        where: 'Sections 1 and 2',
        after: ['tables', 'small'],
        what: 'The bound with two errors, first for prices and then for ranks.',
      },
    ],
  },
  {
    title: 'OpenAI, Adelic comparison for tensors and Hodge filtrations',
    url: `${MATH}/Adelic-comparison-for-tensors-and-Hodge-filtrations-December-11-2026/paper.pdf`,
    parts: [
      {
        where: 'The introduction and section A1',
        after: ['places'],
        what: 'Theorem A.1, the inequality for all places at once.',
      },
    ],
  },
  {
    title: 'OpenAI, The abc conjecture',
    url: `${MATH}/The-abc-conjecture-December-11-2026/paper.pdf`,
    parts: [
      {
        where: 'Sections 1, 1.4 and 1.6',
        after: ['roots', 'abc'],
        what: 'The statement, the polynomial model, and an outline of the proof.',
      },
    ],
  },
];
