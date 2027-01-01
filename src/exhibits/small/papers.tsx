import type { ReactNode } from 'react';

/** What the steps of the lesson say, in the terms and signs of the papers. */
export const PAPERS: ReactNode[] = [
  <p key="0">
    <i>v</i>₂(<i>x</i>) is the number of twos in <i>x</i>, and |<i>x</i>|₂ = 2
    <sup>
      −<i>v</i>
    </sup>{' '}
    its <b>2-adic absolute value</b>. So |64|₂ = 1/64 and |128|₂ = 1/128. The counter keeps <i>x</i>{' '}
    modulo 2<sup>6</sup>.
  </p>,
  <p key="1">
    1 = Z + G + L, where Z is the number, G is divisible by 2<sup>q</sup>, and L is small in the
    ordinary sense: |G|₂ ≤ 2<sup>−q</sup> and |L| &lt; 1/2.
  </p>,
  <p key="2">
    Z has the entries 2<sup>q(j−i)</sup>, so Z = <i>u</i> ⊗ <i>v</i> has rank 1. They are multiples
    of 2<sup>−b</sup> with <i>b</i> = <i>q</i>(<i>r</i> − 1).
  </p>,
  <p key="3">
    I = Z + G + L. G takes the blue entries away, and all of them are multiples of 2<sup>q</sup>. L
    takes the orange ones away.
  </p>,
  <p key="4">
    The question is for Y = Z + G + L with a tensor Y of shared words. How much cheaper than Y can Z
    be?
  </p>,
  <p key="5">
    <b>Rank bound</b>: R / <i>r</i> ≥ (1 − ε²)(<i>q</i> − log₂(1 + ε)) / (<i>q</i> + <i>b</i>
    ), where R is the rank of Z and ε the size of L against that of I, as the root of the sum of
    squares.
  </p>,
  <p key="6">
    B = Z + G = I − L. By the singular values of B, |det B| ≤ (1 + ε)<sup>r</sup>.
  </p>,
  <p key="7">
    Expand det B row by row. A term with <i>k</i> rows from Z is a multiple of 2
    <sup>q(r−k) − bk</sup>, and it is 0 for <i>k</i> &gt; R. So |det B| ≥ 2<sup>q(r−R) − bR</sup>,
    here with R = 1.
  </p>,
  <p key="8">
    <b>Theorem 1.1</b> and corollary 1.2 of the paper Arithmetic tensor geometry do the same for
    prices: if <i>b</i>/<i>q</i> → 0 and ε → 0, then <i>n</i> copies still cost at least <i>n</i>{' '}
    w(Y) − o(<i>n</i>).
  </p>,
];
