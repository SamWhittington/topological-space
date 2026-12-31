import { Component, type ReactNode, Suspense } from 'react';
import { EXHIBITS } from '../exhibits';
import { read, record, useHash, write } from './address';
import { Menu } from './Menu';
import styles from './shell.module.css';

/** An exhibit that fails says so, and leaves the rest standing. */
class Boundary extends Component<{ children: ReactNode }, { error?: Error }> {
  override state: { error?: Error } = {};
  static getDerivedStateFromError = (error: Error) => ({ error });
  override render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    return (
      <p role="alert" className={styles.failure}>
        This picture could not be drawn. It needs WebGPU or WebGL 2. <small>{error.message}</small>
      </p>
    );
  }
}

export function App() {
  const hash = useHash();
  const { exhibit, settings } = read(hash);
  const { id, title, View } = EXHIBITS.find((e) => e.id === exhibit) ?? EXHIBITS[0];
  return (
    <main className={styles.main}>
      <Boundary key={hash}>
        <Suspense>
          <View settings={settings} onSettings={(next) => record(write(id, next))} />
        </Suspense>
      </Boundary>
      <header className={styles.header}>
        <p>Topological Space</p>
        <h1>{title}</h1>
        <Menu open={id} />
      </header>
    </main>
  );
}
