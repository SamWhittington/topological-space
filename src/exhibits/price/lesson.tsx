import type { Step } from '../../shell/Lesson';
import { calm } from '../../shell/motion';
import { distance, evenly, length, type Point, price, shadow, wires, write } from './model';

interface State {
  sites: readonly Point[];
  turn: number;
}
const ROW: Point[] = [-0.8, -0.4, 0, 0.4, 0.8].map((x) => [x, 0]);
type Options = { sites: string; turn: number; runs: boolean };

export function lesson({ sites, turn }: State): Step<Options>[] {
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
      set: { sites: triangle, turn: 0.07, runs: false },
    },
    {
      text: (
        <p>
          Let light fall over the floor from one side. The three throw a shadow on a line. Nobody
          between the two ends makes it longer. Turn the light, and the shadow grows and shrinks.
        </p>
      ),
      set: { sites: triangle, turn: 0, runs: false },
      task: {
        ask: 'Turn the light until the shadow is as short as it can be.',
        done: three && high - low < 0.87,
      },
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
      set: { sites: write(evenly(2)), turn: 0.07, runs: false },
    },
    {
      text: (
        <p>
          For any group the average times π/2 gives half the length of a band pulled tight round
          them all. So only the outline counts.
        </p>
      ),
      set: { sites: triangle, turn: 0.2, runs: false },
      task: {
        ask: 'Drag Carol to a place where her copy costs as good as nothing extra, though not onto the others. Where would it cost nothing at all?',
        done: away && price(sites) < distance(sites[0], sites[1]) + 0.01,
      },
    },
    {
      text: (
        <p>
          Five people in a row: the band is a line, and wires cost no more than the price. Out on
          the floor this changes. Whoever stands inside the band may walk about, and the price
          stays.
        </p>
      ),
      set: { sites: write(ROW), turn: 0.3, runs: false },
      task: {
        ask: 'Move people until the wires cost at least one and a half times the price.',
        // Places are rounded to three digits.
        done: price(sites) > 0 && length(sites, wires(sites)) > 1.5 * price(sites) - 0.005,
      },
    },
    {
      text: (
        <>
          <p>
            Could a cleverer way of sharing cost less? A preprint proves that it cannot. There are
            prices that no work which people do on their own can raise, and all over the plane they
            agree on a shared bit: half the way round.
          </p>
          <p>
            As long as there is only one plan for the wires, it is enough to count what they carry
            across every straight cut. With a choice between plans, counting fails. The next chapter
            shows how.
          </p>
        </>
      ),
      set: { sites: triangle, turn: 0.07, runs: !calm },
    },
  ];
}
