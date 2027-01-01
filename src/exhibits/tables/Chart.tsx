import { mostOfPairs, priceOfAgree } from './model';
import styles from './tables.module.css';

/** Bits to the right, from 1 to 12, and the price upwards. */
const [RIGHT, TOP] = [12, 18];
const line = (f: (d: number) => number) =>
  Array.from({ length: 89 }, (_, i) => 1 + i / 8)
    .map((x) => `${x.toFixed(3)},${(-f(2 ** x)).toFixed(3)}`)
    .join(' ');

export const Chart = ({ d }: { d: number }) => {
  const x = Math.log2(d);
  return (
    <svg
      className={styles.chart}
      viewBox={`0.4 ${-TOP - 0.6} ${RIGHT} ${TOP + 1.2}`}
      preserveAspectRatio="none"
      role="img"
      aria-label={`Prices against the number of values. At ${d} values: ${priceOfAgree(d).toFixed(2)} for the left table, at most ${mostOfPairs(d).toFixed(2)} for the right one.`}
    >
      <polyline className={styles.left} points={line(priceOfAgree)} />
      <polyline className={styles.right} points={line(mostOfPairs)} />
      <line className={styles.now} x1={x} x2={x} y1={-TOP} y2={0} />
    </svg>
  );
};
