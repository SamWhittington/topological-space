/** The canvas, for as long as you stay in one universe. */
import { useEffect, useRef, useState } from 'react';
import type { Mat } from '../../maths/geometry';
import type { SpaceId } from '../../maths/spaces';
import { ABOUT } from './claims';
import { enter, type View } from './scene';
import styles from './universe.module.css';

interface Props {
  id: SpaceId;
  /** Where you come in; otherwise at the entrance. */
  from: Mat | null;
  view: View;
  onMove(pose: Mat, still: boolean): void;
}

export function Canvas({ id, from, view, onMove }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const scene = useRef<Awaited<ReturnType<typeof enter>>>(null);
  const [start] = useState({ from, view, onMove });
  const [error, setError] = useState<Error>();

  useEffect(() => {
    let left = false;
    enter(host.current!, id, start.from, start.view, start.onMove).then(
      (entered) => (left ? entered.dispose() : (scene.current = entered)),
      (reason: Error) => setError(reason),
    );
    return () => {
      left = true;
      scene.current?.dispose();
      scene.current = null;
    };
  }, [id, start]);

  useEffect(() => {
    if (view !== start.view) scene.current?.set(view);
  }, [view, start]);

  if (error) throw error;
  return (
    <div
      ref={host}
      className={styles.sky}
      tabIndex={0}
      role="application"
      aria-label={`Inside the ${ABOUT[id].name}. Arrow keys turn, W A S D move, Q and E roll.`}
    />
  );
}
