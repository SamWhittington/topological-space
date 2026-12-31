/** The ordinary sphere of which each point stands for a fibre. */
import { colourOf } from './look';
import type { Fibre } from './model';
import styles from './hopf.module.css';

const LEAN = 0.5;

export function BaseSphere({ fibres }: { fibres: Fibre[] }) {
  const dots = fibres.map(({ latitude, longitude }) => {
    const [x, y, z] = [
      Math.sin(latitude) * Math.cos(longitude),
      Math.sin(latitude) * Math.sin(longitude),
      Math.cos(latitude),
    ];
    // Seen from a little above.
    const up = z * Math.cos(LEAN) + y * Math.sin(LEAN);
    const near = y * -Math.cos(LEAN) + z * Math.sin(LEAN);
    return { x, y: -up, near, colour: `#${colourOf(latitude, longitude).getHexString()}` };
  });
  dots.sort((a, b) => a.near - b.near);
  return (
    <svg
      className={styles.sphere}
      viewBox="-1.1 -1.1 2.2 2.2"
      role="img"
      aria-label="The points whose fibres are shown"
    >
      <circle r={1} />
      {dots.map(({ x, y, near, colour }, i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r={0.035 + 0.012 * near}
          fill={colour}
          opacity={near < 0 ? 0.35 : 1}
        />
      ))}
    </svg>
  );
}
