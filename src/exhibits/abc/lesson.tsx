import type { Step } from '../../shell/Lesson';
import type { Options } from './Abc';
import { FIXED, gain, type Hit } from './model';

const SUMS = { show: 'sums' };

interface State extends Options {
  above: number;
  chosen?: Hit;
}

export function lesson({ show, extra, above, chosen, away, bits }: State): Step<Options>[] {
  return [
    {
      text: (
        <>
          <p>
            1 + 80 = 81. Both 80 = 2·2·2·2·5 and 81 = 3·3·3·3 are built from few primes. Take each
            prime once: 2·3·5 = 30. That is much less than 81.
          </p>
          <p>
            Each point is a sum <i>a</i> + <i>b</i> = <i>c</i> without a common divisor. Upwards
            goes <i>c</i>, to the right the product of its primes. The further back a point stands,
            the smaller is <i>a</i> against <i>c</i>.
          </p>
        </>
      ),
      set: { ...SUMS, extra: 0, a: 1, c: 81 },
      papers: (
        <p>
          The product of the primes is the <b>radical</b> rad(<i>abc</i>).
        </p>
      ),
    },
    {
      text: (
        <p>
          On the glass the two are equal. Nearly all sums lie far below it. The golden ones above
          are rare: in them high powers meet, and adding does not like that.
        </p>
      ),
      set: { ...SUMS, extra: 0, a: 1, c: 81 },
      task: {
        ask: 'Click a golden point whose c is above 10,000, or find one with the slider. Look at its primes.',
        done: show === 'sums' && !!chosen && chosen.c > 10000 && chosen.radical < chosen.c,
      },
      papers: (
        <p>
          The exponent <i>q</i> with <i>c</i> = rad(<i>abc</i>)<sup>q</sup> is called the{' '}
          <b>quality</b> of the triple. Gold marks <i>q</i> &gt; 1.
        </p>
      ),
    },
    {
      text: (
        <p>
          Now tilt the glass: let <i>c</i> be as large as a power of the product of primes, a little
          above the first. Gold goes out.
        </p>
      ),
      set: { ...SUMS, extra: 0, a: 1, c: 81 },
      task: {
        ask: 'Tilt it until no more than 13 points stay above.',
        done: show === 'sums' && above <= 13 && extra > 0,
      },
      papers: (
        <p>
          The tilted glass is <i>c</i> = rad(<i>abc</i>)<sup>1+ε</sup>.
        </p>
      ),
    },
    {
      text: (
        <>
          <p>
            The <i>abc</i> conjecture: for every tilt, however small, only finitely many points in
            all stay above, even far beyond this picture.
          </p>
          <p>
            What has that to do with sharing? High powers make numbers very small at the few primes
            in them, and chapter 7 gave one inequality for all primes together.
          </p>
        </>
      ),
      set: { ...SUMS, extra: 0.1, a: 1, c: 4375 },
      papers: (
        <p>
          The{' '}
          <b>
            <i>abc</i> conjecture
          </b>{' '}
          of Masser and Oesterlé: for every ε &gt; 0 only finitely many triples without a common
          divisor have <i>c</i> &gt; rad(<i>abc</i>)<sup>1+ε</sup>.
        </p>
      ),
    },
    {
      text: (
        <>
          <p>
            The idea of the new proof, as a picture. Think of a long row of tables. All are alike
            but one, which carries a mark. Carol knows its place. Alice and Bob do not.
          </p>
          <p>
            Suppose infinitely many points stayed above the tilted glass. Then such a row could be
            built so that high powers hide the mark: at the primes where it would show, it is very
            small. The mark then adds to the price of the row at most some fixed amount, in gold,
            however long the row is.
          </p>
        </>
      ),
      set: { show: 'mark', away: 0.6, bits: 1 },
      papers: (
        <p>
          X<sub>m</sub> = Σ<sub>j</sub> <i>e</i>
          <sub>j</sub> ⊗ U<sup>⊗(j−1)</sup> ⊗ C ⊗ U<sup>⊗(m−j)</sup>, with <i>e</i>
          <sub>j</sub> at the one site that knows. The adelic comparison gives H(X<sub>m</sub>) ≤{' '}
          <i>m</i> H(U) + O(1).
        </p>
      ),
    },
    {
      text: (
        <>
          <p>
            Now Alice and Bob share a guess of the place. That costs their distance for every bit.
            They test the table there. A wrong guess leaves nothing. A right one leaves a word that
            all three know: the place. And such a word is worth half the way round the triangle.
          </p>
          <p>
            That is more than the guess has cost. Work alone never raises a price, so the row and
            the guess together cost at least what comes out. The mark adds at least the difference,
            in green. It grows with every bit of the place.
          </p>
        </>
      ),
      set: { show: 'mark', away: 0.6, bits: 1 },
      task: {
        ask: 'Make the row long enough that the two statements contradict each other.',
        done: show === 'mark' && gain(away) * bits > FIXED,
      },
      papers: (
        <p>
          The paper takes four sites, the fourth close to Carol. Write <i>w</i> for half the way
          round them, and A, T for Alice and Bob. Then H(X<sub>m</sub>) ≥ <i>m</i> H(U) + (<i>w</i>{' '}
          − |AT|) log <i>m</i>, less what the copy for the fourth and the errors of the test take.
        </p>
      ),
    },
    {
      text: (
        <p>
          Both cannot be true. So only finitely many points stay above. It does not matter how near
          Carol is to the line, as long as she is not on it: a longer row makes up for it.
        </p>
      ),
      set: { show: 'mark', away: 0.3, bits: 20 },
      task: {
        ask: 'Carol is nearer now. Find the contradiction again.',
        done: show === 'mark' && away > 0 && away <= 0.3 && gain(away) * bits > FIXED,
      },
      papers: (
        <p>
          <i>e</i> = <i>w</i> − |AT| &gt; 0 is fixed first, then the other constants, and only then{' '}
          <i>m</i>. The supposed triples must supply a list long enough for this <i>m</i>.
        </p>
      ),
    },
    {
      text: (
        <>
          <p>
            That is a sketch. In the paper the test also makes errors, and much of the work goes
            into keeping them small. It dates from December 2026 and was written by an AI. A proof
            checker has accepted a formal version of the result. Referees have not spoken.
          </p>
          <p>
            You have seen what it stands on: three stencils, half the way round, the rules of a fair
            price, two kinds of small, and a staircase that never ends below the floor. The next
            page has the words of the papers, and where to read on.
          </p>
        </>
      ),
      set: { ...SUMS, extra: 0, a: 1, c: 81 },
      papers: (
        <p>
          Section 1.6 of the paper on <i>abc</i> is its own outline. The tables U and C are made
          there from integer matrices called <b>probes</b>, and the test is called the{' '}
          <b>decoder</b>.
        </p>
      ),
    },
  ];
}
