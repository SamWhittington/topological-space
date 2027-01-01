import { useMemo } from 'react';
import { Canvas } from '../../shell/Canvas';
import { Choice, Dial, Panel } from '../../shell/controls';
import controls from '../../shell/controls.module.css';
import { useOptions } from '../../shell/options';
import type { ExhibitProps } from '..';
import { CLAIMS } from './claims';
import { fits, type Square, times, tower } from './model';
import { enter } from './scene';
import styles from './tower.module.css';

const START = { matrix: '2.1.1.1' };
const SOME = [
  ['1.0.0.1', 'Nothing mixed'],
  ['0.-1.1.0', 'A quarter turn'],
  ['1.1.0.1', 'A shear'],
  ['2.1.1.1', 'Arnold’s cat map'],
] as const;

/** What can be done to the rows; every matrix with the determinant 1 comes from these. */
const MOVES: readonly (readonly [string, Square])[] = [
  ['Add row 2 to row 1', [1, 1, 0, 1]],
  ['Take row 2 from row 1', [1, -1, 0, 1]],
  ['Add row 1 to row 2', [1, 0, 1, 1]],
  ['Take row 1 from row 2', [1, 0, -1, 1]],
];

const write = (A: Square) => A.map((x) => x || 0).join('.');
function read(text: string): Square {
  const A = text.split('.').map(Number) as unknown as Square;
  const right = A.length === 4 && A.every(Number.isInteger) && A[0] * A[3] - A[1] * A[2] === 1;
  return right && fits(A) ? A : read(START.matrix);
}

export default function TowerExhibit(props: ExhibitProps) {
  const [{ matrix }, set] = useOptions(START, props);
  const A = useMemo(() => read(matrix), [matrix]);
  const space = tower(A);
  const button = (i: number) => {
    const [text, move] = MOVES[i];
    const next = times(move, A);
    return (
      <button
        className={controls.button}
        disabled={!fits(next)}
        onClick={() => set({ matrix: write(next) })}
      >
        {text}
      </button>
    );
  };
  return (
    <>
      <Canvas
        view={A}
        label="A tower of glass floors in a closed space. Arrow keys turn, W A S D move, Q and E roll."
        enter={enter}
      />
      <Panel claims={CLAIMS}>
        <Choice
          legend="Matrices to begin with"
          options={SOME}
          value={write(A) as (typeof SOME)[number][0]}
          onChange={(next) => set({ matrix: next })}
        />
      </Panel>
      <Dial note="The columns say where the beams overhead run, in steps along the gold and the rose beams of the floor: the first column for the gold beam, the second for the rose one.">
        <div className={styles.matrix}>
          <b className={styles.gold}>{A[0]}</b>
          <b className={styles.rose}>{A[1]}</b>
          {button(0)}
          {button(1)}
          <b className={styles.gold}>{A[2]}</b>
          <b className={styles.rose}>{A[3]}</b>
          {button(2)}
          {button(3)}
        </div>
        <output>
          <b>{space.name === 'Flat' ? 'Flat space' : space.name}</b> · a + d = {A[0] + A[3]}
        </output>
      </Dial>
    </>
  );
}
