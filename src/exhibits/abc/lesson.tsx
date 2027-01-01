import type { Step } from '../../shell/Lesson';
import type { Hit } from './model';
import type { View } from './scene';

interface State extends View {
  above: number;
  chosen?: Hit;
}

export function lesson({ extra, above, chosen }: State): Step<View>[] {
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
      set: { extra: 0, a: 1, c: 81 },
    },
    {
      text: (
        <p>
          On the glass the two are equal. Nearly all sums lie far below it. The golden ones above
          are rare: in them high powers meet, and adding does not like that.
        </p>
      ),
      set: { extra: 0, a: 1, c: 81 },
      task: {
        ask: 'Click a golden point whose c is above 10,000, or find one with the slider. Look at its primes.',
        done: !!chosen && chosen.c > 10000 && chosen.radical < chosen.c,
      },
    },
    {
      text: (
        <p>
          Now tilt the glass: let <i>c</i> be as large as a power of the product of primes, a little
          above the first. Gold goes out.
        </p>
      ),
      set: { extra: 0, a: 1, c: 81 },
      task: {
        ask: 'Tilt it until no more than 13 points stay above.',
        done: above <= 13 && extra > 0,
      },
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
            in them, and the last chapter gave one inequality for all primes together.
          </p>
        </>
      ),
      set: { extra: 0.1, a: 1, c: 4375 },
    },
    {
      text: (
        <>
          <p>
            The idea, in a few words. Suppose infinitely many points stayed above. Then one could
            mark one of <i>m</i> places so that only one person knows which, at a cost that stays
            bounded: high powers hide the mark.
          </p>
          <p>
            But two others can share a guess and test it. If it is right, all of them know the
            place. That is worth more than the guess has cost, by an amount that grows with log{' '}
            <i>m</i> without end. Both cannot be.
          </p>
        </>
      ),
      set: { extra: 0.1, a: 1, c: 4375 },
    },
    {
      text: (
        <>
          <p>
            That is a sketch; the paper has the long way. It dates from December 2026 and was
            written by an AI. A proof checker has accepted a formal version of the result. Referees
            have not spoken.
          </p>
          <p>
            You have seen what it stands on: three stencils, half the way round, two kinds of small,
            and a staircase that never goes below the floor.
          </p>
        </>
      ),
      set: { extra: 0, a: 1, c: 81 },
    },
  ];
}
