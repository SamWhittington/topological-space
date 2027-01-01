import type { Step } from '../../shell/Lesson';
import { calm } from '../../shell/motion';
import { distance, evenly, length, type Point, price, shadow, wires, write } from './model';

interface State {
  sites: readonly Point[];
  turn: number;
  turned: number;
}
/** The step, counted from 0, in which the triangle is added to itself. */
export const TURNING = 6;
const ROW: Point[] = [-0.8, -0.4, 0, 0.4, 0.8].map((x) => [x, 0]);
type Options = { sites: string; turn: number; runs: boolean; turned: number };

export function lesson({ sites, turn, turned }: State): Step<Options>[] {
  const [low, high] = shadow(sites, 2 * Math.PI * turn);
  const three = sites.length === 3;
  const away = three && Math.min(distance(sites[0], sites[2]), distance(sites[1], sites[2])) > 0.1;
  const triangle = write(evenly(3));
  return [
    {
      text: (
        <>
          <p>
            Put the three at the corners of a triangle with sides 1, and let a wire cost its length
            for every bit. Two wires, in gold, share one bit for 2. For long words the stencils came
            down towards 3/2.
          </p>
          <p>That is half the way round the triangle, and no accident.</p>
        </>
      ),
      set: { sites: triangle, turn: 0.07, runs: false, turned: 0 },
      papers: (
        <p>
          The people are <b>sites</b> in the plane. A wire between <i>x</i> and <i>y</i> with{' '}
          <i>d</i> values costs |<i>x</i> − <i>y</i>| log₂ <i>d</i>. The shared word is D
          <sub>I</sub>(<i>d</i>), where I is the set of sites that know it.
        </p>
      ),
    },
    {
      text: (
        <p>
          Let light fall over the floor from one side. The three throw a shadow on a line. Nobody
          between the two ends makes it longer. Turn the light, and the shadow grows and shrinks.
        </p>
      ),
      set: { sites: triangle, turn: 0, runs: false, turned: 0 },
      task: {
        ask: 'Turn the light until the shadow is as short as it can be.',
        done: three && high - low < 0.87,
      },
      papers: (
        <p>
          The <b>width</b> of I in the direction <i>u</i> is max ⟨<i>x</i>, <i>u</i>⟩ − min ⟨
          <i>x</i>, <i>u</i>⟩ over all <i>x</i> in I.
        </p>
      ),
    },
    {
      text: (
        <>
          <p>
            The curtain keeps all shadows: the longer the shadow in a direction, the higher it hangs
            there. The gold line is their average.
          </p>
          <p>
            With only two people we know what is fair: the length of the wire. The average shadow
            times π/2 is just that. So let us price every group this way.
          </p>
        </>
      ),
      set: { sites: write(evenly(2)), turn: 0.07, runs: false, turned: 0 },
      papers: (
        <p>
          The average width, scaled so that a segment has its length, is the <b>mean width</b> W(I).
          In the plane the factor is π/2.
        </p>
      ),
    },
    {
      text: (
        <p>
          For any group the average times π/2 gives half the length of a band pulled tight round
          them all. So only the outline counts.
        </p>
      ),
      set: { sites: triangle, turn: 0.2, runs: false, turned: 0 },
      task: {
        ask: 'Drag Carol to a place where her copy costs as good as nothing extra, though not onto the others. Where would it cost nothing at all?',
        done: away && price(sites) < distance(sites[0], sites[1]) + 0.01,
      },
      papers: (
        <p>
          Cauchy’s formula: W(I) = Δ(I), half the perimeter of the <b>convex hull</b>. The papers
          also write W(I) = √(2π) E max ⟨<i>g</i>, <i>x</i>⟩ with a Gaussian vector <i>g</i>.
        </p>
      ),
    },
    {
      text: (
        <p>
          Five people in a row: the band is a line, and wires cost no more than the price. Out on
          the floor this changes. Whoever stands inside the band may walk about, and the price
          stays.
        </p>
      ),
      set: { sites: write(ROW), turn: 0.3, runs: false, turned: 0 },
      task: {
        ask: 'Move people until the wires cost at least one and a half times the price.',
        // Places are rounded to three digits.
        done: price(sites) > 0 && length(sites, wires(sites)) > 1.5 * price(sites) - 0.005,
      },
      papers: (
        <p>
          W(I) lies between the diameter of I and the length of any tree that joins it. Bryant and
          Tupper call such a measure for sets a <b>diversity</b>.
        </p>
      ),
    },
    {
      text: (
        <>
          <p>
            Could a cleverer way of sharing cost less? Look at all the lines that run along the
            light. Those with somebody on either side are the ones between the two blue lines. So
            they fill just the shadow.
          </p>
          <p>
            The word must get across each such line, and only wires that cross it can bring it. But
            a wire crosses only the lines in its own shadow. So in every direction the shadows of
            all wires together, counted once for every bit that they carry, are at least as long as
            the shadow of the group. Take averages: the wires cost at least half the band.
          </p>
        </>
      ),
      set: { sites: triangle, turn: 0.07, runs: false, turned: 0 },
      papers: (
        <p>
          A line that separates I is a <b>cut</b>. Across it D<sub>I</sub>(<i>d</i>) has rank{' '}
          <i>d</i>, and a wire that it hits has the rank of its dimension. Integrate the logarithm
          of the rank over all lines: this is the formula of Cauchy and Crofton.
        </p>
      ),
    },
    {
      text: (
        <>
          <p>
            That settles it for a single plan. A fair price must hold for choices between plans too,
            and there counting at lines fails. Yet it cannot be less than 3/2 either. Add the
            triangle to itself turned half round: every point of the one plus every point of the
            other. This gives a hexagon, with each side of the triangle twice.
          </p>
          <p>
            Such a sum costs at most what its two parts cost. But to add a segment always costs just
            its length more, as the paper proves. The hexagon is also a sum of three segments, so it
            costs 3. And a triangle costs at most 3/2, as long words show. So 3 ≤ 3/2 + 3/2. There
            is no room: each triangle costs 3/2.
          </p>
        </>
      ),
      set: { sites: triangle, turn: 0.07, runs: false, turned: 0 },
      task: {
        ask: 'Add the turned triangle all the way, and find each side of the triangle twice.',
        done: three && turned > 0.98,
      },
      papers: (
        <p>
          T + (−T) is a <b>Minkowski sum</b>. Write δ for the price of a shared bit. δ(T + (−T)) = |
          <i>e</i>₁| + |<i>e</i>₂| + |<i>e</i>₃| ≤ δ(T) + δ(−T) ≤ per(T). This is for prices that
          grow in step with the lengths, and the paper reduces all others to them.
        </p>
      ),
    },
    {
      text: (
        <>
          <p>
            But are there any fair prices at all that charge every wire its length, all over the
            plane? That is the hard part. A preprint proves that there are, and that they all agree
            on a shared bit: half the way round.
          </p>
          <p>What exactly makes a price fair? The next chapter gives the rules.</p>
        </>
      ),
      set: { sites: triangle, turn: 0.07, runs: !calm, turned: 0 },
      papers: (
        <p>
          <b>Theorem 1.1</b> of the Euclidean paper: compatible prices H exist with H(D<sub>I</sub>(
          <i>d</i>)) = W(I) log₂ <i>d</i>. <b>Theorem 5.3</b>: every system of prices that gives
          wires their lengths on the whole plane has this value.
        </p>
      ),
    },
  ];
}
