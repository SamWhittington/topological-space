/** A scene on the page for as long as the component lives; key it to start afresh. */
import { useEffect, useRef, useState } from 'react';
import styles from './controls.module.css';

export interface Scene<V> {
  set(view: V): void;
  dispose(): void;
}

interface Props<V> {
  enter(host: HTMLElement, view: V): Promise<Scene<V>>;
  /** Plain data: a change of any value in it reaches the scene. */
  view: V;
  /** What a screen reader says of it, with its keys. */
  label: string;
}

export function Canvas<V>({ enter, view, label }: Props<V>) {
  const host = useRef<HTMLDivElement>(null);
  const scene = useRef<Scene<V>>(null);
  const [start] = useState(() => ({ enter, view }));
  const wanted = JSON.stringify(view);
  const given = useRef(wanted);
  const [error, setError] = useState<Error>();

  useEffect(() => {
    let left = false;
    start.enter(host.current!, start.view).then(
      (entered) => {
        if (left) return entered.dispose();
        scene.current = entered;
        // It may have been set anew while the graphics card was being asked for.
        if (given.current !== JSON.stringify(start.view))
          entered.set(JSON.parse(given.current) as V);
      },
      (reason: Error) => setError(reason),
    );
    return () => {
      left = true;
      scene.current?.dispose();
      scene.current = null;
    };
  }, [start]);

  useEffect(() => {
    if (given.current === wanted) return;
    given.current = wanted;
    scene.current?.set(JSON.parse(wanted) as V);
  }, [wanted]);

  if (error) throw error;
  return (
    <div ref={host} className={styles.canvas} tabIndex={0} role="application" aria-label={label} />
  );
}
