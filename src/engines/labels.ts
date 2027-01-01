/** Words that stand at points of a scene, as text of the page. */
import { type PerspectiveCamera, Vector3 } from 'three/webgpu';
import type { Triple } from './swarm';
import styles from './labels.module.css';

export interface Label {
  text: string;
  at: Triple;
  /** A colour of the page. */
  colour?: string;
}

export class Labels {
  private readonly box = document.createElement('div');
  private list: readonly Label[] = [];

  constructor(host: HTMLElement) {
    this.box.className = styles.labels;
    // What they say is said in the text of the page as well.
    this.box.ariaHidden = 'true';
    host.append(this.box);
  }

  set(list: readonly Label[]): void {
    this.list = list;
    while (this.box.childElementCount > list.length) this.box.lastElementChild!.remove();
    while (this.box.childElementCount < list.length)
      this.box.append(document.createElement('span'));
    list.forEach(({ text, colour }, i) => {
      const span = this.box.children[i] as HTMLElement;
      if (span.textContent !== text) span.textContent = text;
      span.style.color = colour ?? '';
    });
  }

  place(camera: PerspectiveCamera): void {
    const { clientWidth: width, clientHeight: height } = this.box;
    this.list.forEach(({ at }, i) => {
      const p = new Vector3(...at).project(camera);
      const span = this.box.children[i] as HTMLElement;
      span.hidden = p.z > 1;
      span.style.transform = `translate(${((p.x + 1) / 2) * width}px, ${((1 - p.y) / 2) * height}px) translate(-50%, -50%)`;
    });
  }

  dispose(): void {
    this.box.remove();
  }
}
