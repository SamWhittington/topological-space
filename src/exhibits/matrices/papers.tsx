import type { ReactNode } from 'react';

/** What the steps of the lesson say, in the terms and signs of the papers. */
export const PAPERS: ReactNode[] = [
  <p key="0">
    The <b>matrix multiplication tensor</b> <i>T</i>
    <sub>n</sub> = Σ <i>e</i>
    <sub>ij</sub> ⊗ <i>e</i>
    <sub>jk</sub> ⊗ <i>e</i>
    <sub>ki</sub>, summed over <i>i</i>, <i>j</i>, <i>k</i> from 1 to <i>n</i>. Here <i>n</i> = 2.
    The third index is read as (<i>k</i>, <i>i</i>), our <i>c</i>
    <sub>ik</sub>.
  </p>,
  <p key="1">
    One multiplication is a <b>simple tensor</b> <i>u</i> ⊗ <i>v</i> ⊗ <i>w</i>: a combination of
    entries <i>a</i>, one of entries <i>b</i>, and a list of places with signs.
  </p>,
  <p key="2">
    The least number <i>r</i> of simple tensors with sum <i>T</i> is the <b>rank</b> R(
    <i>T</i>). Strassen shows R(<i>T</i>₂) ≤ 7.
  </p>,
  <p key="3">
    <i>T</i>
    <sub>m</sub> ⊗ <i>T</i>
    <sub>n</sub> = <i>T</i>
    <sub>mn</sub>, so R(<i>T</i>
    <sub>n</sub>) ≤ 7<sup>k</sup> for <i>n</i> = 2<sup>k</sup>. The <b>exponent</b> ω is the infimum
    of all <i>s</i> such that <i>n</i> × <i>n</i> matrices can be multiplied in O(
    <i>n</i>
    <sup>s</sup>) operations.
  </p>,
  <p key="4">
    <i>T</i>
    <sub>n</sub> = D<sub>AB</sub>(<i>n</i>) ⊗ D<sub>BC</sub>(<i>n</i>) ⊗ D<sub>CA</sub>(<i>n</i>),
    and R(<i>T</i>) ≤ <i>r</i> means <i>T</i> ⪯ D<sub>ABC</sub>(<i>r</i>).
  </p>,
  <p key="5">
    Π log <i>n</i> ≤ <i>D</i> log <i>r</i>, so <i>r</i> ≥ <i>n</i>
    <sup>Π/D</sup>. Here Π is the sum of the three distances and <i>D</i> the price of a shared bit.
    In the plane <i>D</i> = Π/2, and the power is 2.
  </p>,
  <p key="6">
    Three distances always fit a <b>tripod</b> with arms <i>a</i>₁, <i>a</i>₂, <i>a</i>₃. For every
    spectral point <i>D</i> ≥ <i>s</i> − 1/(1/<i>a</i>₁ + 1/<i>a</i>₂ + 1/<i>a</i>₃) with <i>s</i> ={' '}
    <i>a</i>₁ + <i>a</i>₂ + <i>a</i>₃, and Π = 2<i>s</i>. In the plane <i>D</i> = <i>s</i>.
  </p>,
  <p key="7">
    ω = 9/4 over every field. Above: for the largest spectral value φ(<i>T</i>
    <sub>n</sub>) = <i>n</i>
    <sup>9/4</sup>, Strassen’s theorem gives methods with every power above 9/4. Below: a smaller ω
    would test lists for repeated entries too cheaply.
  </p>,
];
