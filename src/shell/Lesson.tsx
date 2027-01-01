/** A lesson, step by step. A step may set the picture, and may ask for something that the page can check. */
import type { ReactNode } from 'react';
import styles from './lesson.module.css';
import { write } from './address';

export interface Step<T> {
  text: ReactNode;
  /** What the picture shows when the step is opened. */
  set?: Partial<T>;
  task?: { ask: string; done: boolean };
}

interface Props<T> {
  steps: readonly Step<T>[];
  step: number;
  onStep(step: number, set?: Partial<T>): void;
  /** The chapter of this lesson, and the exhibit that goes on with it. */
  chapter: number;
  next?: { id: string; title: string };
}

export function Lesson<T>({ steps, step, onStep, chapter, next }: Props<T>) {
  const at = Math.min(steps.length - 1, Math.max(0, Math.round(step)));
  const { text, task } = steps[at];
  const go = (to: number) => onStep(to, steps[to].set);
  return (
    <div className={styles.lesson}>
      <p className={styles.where}>
        Chapter {chapter}, step {at + 1} of {steps.length}
      </p>
      <div aria-live="polite">
        <div className={styles.text}>{text}</div>
        {task && (
          <p className={task.done ? styles.done : styles.task}>
            <b>{task.done ? 'Done. ' : 'Try it. '}</b>
            {task.ask}
          </p>
        )}
      </div>
      <div className={styles.ways}>
        <button disabled={!at} onClick={() => go(at - 1)}>
          Back
        </button>
        {at < steps.length - 1 ? (
          <button className={styles.on} onClick={() => go(at + 1)}>
            Next
          </button>
        ) : (
          next && (
            <a className={styles.on} href={write(next.id, {})}>
              {next.title}
            </a>
          )
        )}
      </div>
    </div>
  );
}
