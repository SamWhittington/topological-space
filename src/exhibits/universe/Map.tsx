/** The cell from outside, in the projection that keeps straight lines straight, and where you are in it. */
import { type RefObject, useImperativeHandle, useRef } from 'react';
import { apply, type Mat, multiply, rotation, translation, type Vec } from '../../maths/geometry';
import { place } from '../../maths/pose';
import { cell, type SpaceId } from '../../maths/spaces';
import styles from './universe.module.css';

export interface MapHandle {
  show(pose: Mat): void;
}

const SIDE = multiply(rotation([1, 0, 0, 0], 0.42), rotation([0, 1, 0, 0], -0.5));

export function CellMap({ id, ref }: { id: SpaceId; ref: RefObject<MapHandle | null> }) {
  const craft = useRef<SVGPathElement>(null);
  const { k, edges, inradius } = cell(id);
  const flat = (p: Vec) => {
    const [x, y, z, w] = apply(SIDE, p);
    return [x / w, -y / w, z / w];
  };
  const lines = edges.map(({ ends }) => ends.map(flat));
  const size = Math.max(...lines.flat().map(([x, y]) => Math.hypot(x, y)));
  useImperativeHandle(ref, () => ({
    show(pose) {
      const ahead = multiply(pose, translation(k, [0, 0, -1, 0], inradius * 0.05));
      const [[x, y], [u, v]] = [place(pose), place(ahead)].map(flat);
      const turn = (Math.atan2(v - y, u - x) * 180) / Math.PI;
      craft.current?.setAttribute(
        'transform',
        `translate(${(x / size) * 90} ${(y / size) * 90}) rotate(${turn})`,
      );
    },
  }));
  return (
    <svg
      className={styles.map}
      viewBox="-100 -100 200 200"
      role="img"
      aria-label="Your place in the cell"
    >
      {lines.map(([a, b], i) => (
        <line
          key={i}
          {...{ x1: a[0], y1: a[1], x2: b[0], y2: b[1] }}
          transform={`scale(${90 / size})`}
          opacity={0.45 + (0.4 * (a[2] + b[2])) / (2 * size)}
        />
      ))}
      <circle r="3.5" />
      <path ref={craft} d="M11 0 L-7 6.5 L-3 0 L-7 -6.5 Z" />
    </svg>
  );
}
