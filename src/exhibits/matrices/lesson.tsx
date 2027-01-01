import type { Step } from '../../shell/Lesson';
import type { Options } from './Matrices';
import { SEVEN, total, wanted } from './model';
import { PAPERS } from './papers';

const NONE = '0000000';
const ALL = '1111111';
const CUBE = { show: 'cube' };
const PEOPLE = { show: 'people' };

/** Whether these multiplications together give just what is wanted. */
const right = (on: string) => {
  const chosen = SEVEN.filter((_, i) => on[i] === '1');
  return [0, 1, 2, 3].every((a) =>
    [0, 1, 2, 3].every((b) =>
      [0, 1, 2, 3].every((c) => total(chosen, a, b, c) === (wanted(a, b, c) ? 1 : 0)),
    ),
  );
};

export function lesson({ show, on, ratio, moved }: Options & Seen): Step<Options>[] {
  const cube = show === 'cube';
  return [
    {
      text: (
        <>
          <p>
            Multiply two small matrices, <i>a</i> and <i>b</i>, with two rows and two columns each.
            The result <i>c</i> has four entries. Each is a sum of two products, such as <i>c</i>₁₁
            = <i>a</i>₁₁<i>b</i>₁₁ + <i>a</i>₁₂<i>b</i>₂₁. That makes 8 multiplications.
          </p>
          <p>
            The cube is a table of all this. An entry <i>a</i> is chosen to the right, an entry{' '}
            <i>b</i> towards you, an entry <i>c</i> upwards. The 8 green frames mark the products
            that are wanted, each where it belongs.
          </p>
        </>
      ),
      set: { ...CUBE, on: NONE },
      papers: PAPERS[0],
    },
    {
      text: (
        <p>
          A single multiplication can do more than one product. Add first, then multiply: (<i>a</i>
          ₁₁ + <i>a</i>₂₂) · (<i>b</i>₁₁ + <i>b</i>₂₂). Send the result to <i>c</i>₁₁ and to{' '}
          <i>c</i>₂₂. This fills 8 places of the cube with beads. Only 2 of them stand in a frame.
          The other 6 are unwanted, and something must take them away again.
        </p>
      ),
      set: { ...CUBE, on: '1000000' },
      papers: PAPERS[1],
    },
    {
      text: (
        <p>
          Strassen found in 1969 how to do it. Blue beads count −1 and cancel golden ones. In the
          end a bead must stand in every frame, and nowhere else.
        </p>
      ),
      set: { ...CUBE, on: '1000000' },
      task: {
        ask: 'Switch on the other multiplications, one after the other. How many does it take?',
        done: cube && right(on),
      },
      papers: PAPERS[2],
    },
    {
      text: (
        <>
          <p>
            Seven instead of eight. Why does one matter? Because entries may be matrices themselves.
            Cut a large matrix into four blocks, multiply the blocks in the same way, and so on.
            After 10 rounds, for 1024 rows, 8¹⁰ = 1,073,741,824 multiplications have become 7¹⁰ =
            282,475,249.
          </p>
          <p>
            When the size doubles, the work grows by 7 and not by 8. So it grows like the size to
            the power log₂ 7 = 2.81 and not 3. The smallest power that can be reached is called the
            exponent of matrix multiplication.
          </p>
        </>
      ),
      set: { ...CUBE, on: ALL },
      papers: PAPERS[3],
    },
    {
      text: (
        <>
          <p>
            And this is a question about sharing. Look at <i>a</i>
            <sub>ij</sub> <i>b</i>
            <sub>jk</sub> → <i>c</i>
            <sub>ik</sub>. Give <i>a</i> to Alice, <i>b</i> to Bob and <i>c</i> to Carol. Each two
            of them have one number in common: <i>j</i>, <i>k</i> and <i>i</i>. That is three wires
            round a triangle, as in chapter 1.
          </p>
          <p>
            A method with 7 multiplications makes these wires from a single shared word with 7
            values: which multiplication is on. So the wires cannot cost more than that word.
          </p>
        </>
      ),
      set: { ...PEOPLE, x: 0.5, y: 0.9 },
      papers: PAPERS[4],
    },
    {
      text: (
        <>
          <p>
            Let the matrices have <i>n</i> rows, and let a method take <i>r</i> multiplications.
            Three wires with <i>n</i> values cost all the way round times log <i>n</i>. A word with{' '}
            <i>r</i> values costs the price of a shared bit times log <i>r</i>. So <i>r</i> is at
            least <i>n</i> to the power
          </p>
          <p>all the way round / price of a shared bit.</p>
          <p>In the plane this price is half the way round, wherever the three stand.</p>
        </>
      ),
      set: { ...PEOPLE, x: 0.5, y: 0.9 },
      task: {
        ask: 'Move Carol about. What does the plane say of the power?',
        done: !cube && moved,
      },
      papers: PAPERS[5],
    },
    {
      text: (
        <>
          <p>
            Always 2. That is no news: the result alone has <i>n</i>² entries. To learn more,
            sharing must be cheaper against the wires. Prices for the plane do not allow that, as
            they have to fit people at every point of it.
          </p>
          <p>
            So ask for prices that fit these three people only. Keep the three distances, but let
            all ways lead through one middle, as on a tripod. There a shared bit may cost less. A
            preprint finds how far it can fall, for any three arms. The dial shows it.
          </p>
        </>
      ),
      set: { ...PEOPLE, x: 0.5, y: 0.9 },
      task: {
        ask: 'Move Carol until the power on the tripod is as large as it can be.',
        done: !cube && ratio > 2.2495,
      },
      papers: PAPERS[6],
    },
    {
      text: (
        <>
          <p>
            With three equal arms: 6 / (8/3) = 9/4 = 2.25. No three people anywhere give more, so no
            such price forbids a method with this power. The same preprint shows that this price
            does exist, so no method does better. If it is right, the exponent is 9/4.
          </p>
          <p>
            So far all entries were exact. Number theory has to live with errors, and it knows two
            kinds of small. That is where the geometry becomes arithmetic.
          </p>
        </>
      ),
      set: { ...PEOPLE, x: 0, y: 1.732 },
      papers: PAPERS[7],
    },
  ];
}

/** What the page knows besides its settings. */
export interface Seen {
  ratio: number;
  /** Whether Carol has left the place where the step puts her. */
  moved: boolean;
}
