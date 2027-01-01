/** The panel of an exhibit and what stands in it. */
import { type PointerEvent, type ReactNode, useId } from 'react';
import { type Claim, Claims } from './Claims';
import styles from './controls.module.css';

export const Panel = ({
  children,
  claims,
  lesson,
}: {
  children?: ReactNode;
  claims: Claim[];
  /** A lesson stands first, and gets more room. */
  lesson?: ReactNode;
}) => (
  <section
    className={lesson ? `${styles.panel} ${styles.teaching}` : styles.panel}
    aria-label="Settings"
  >
    {lesson}
    {children}
    <details>
      <summary>What is true here</summary>
      <Claims claims={claims} />
    </details>
  </section>
);

interface ChoiceProps<T extends string> {
  legend: string;
  /** One name for all groups of which only one choice counts. */
  name?: string;
  options: readonly (readonly [T, string])[];
  value: T;
  /** Side by side, for short names. */
  row?: boolean;
  onChange(value: T): void;
}

export function Choice<T extends string>({
  legend,
  name,
  options,
  value,
  row,
  onChange,
}: ChoiceProps<T>) {
  const own = useId();
  return (
    <fieldset className={row ? `${styles.choice} ${styles.row}` : styles.choice}>
      <legend>{legend}</legend>
      {options.map(([id, text]) => (
        <label key={id}>
          <input
            type="radio"
            name={name ?? own}
            checked={id === value}
            onChange={() => onChange(id)}
          />
          <span>{text}</span>
        </label>
      ))}
    </fieldset>
  );
}

interface CheckProps {
  checked: boolean;
  onChange(checked: boolean): void;
  children: ReactNode;
}

export const Check = ({ checked, onChange, children }: CheckProps) => (
  <label className={styles.check}>
    <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    {children}
  </label>
);

interface SliderProps {
  label: string;
  min: number;
  max: number;
  /** A whole number of steps lies between the ends; by default 400. */
  step?: number;
  value: number;
  onChange(value: number): void;
  /** What the value means, in words and numbers. */
  children?: ReactNode;
}

export function Slider({ label, min, max, step, value, onChange, children }: SliderProps) {
  const id = useId();
  return (
    <div className={styles.slider}>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="range"
        {...{ min, max, value }}
        step={step ?? (max - min) / 400}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      {children && <output htmlFor={id}>{children}</output>}
    </div>
  );
}

/** The main control, on the picture. */
export const Dial = ({ children, note }: { children: ReactNode; note: string }) => (
  <div className={styles.dial}>
    {children}
    <p>{note}</p>
  </div>
);

interface PadProps {
  label: string;
  /** What the point stands for, in words. */
  text: string;
  /** Left, bottom, right and top of the part of the plane that is shown. */
  box: readonly [number, number, number, number];
  value: { x: number; y: number };
  /** How far an arrow key moves the point. */
  step: number;
  onChange(x: number, y: number): void;
  /** What is drawn under the point, in the coordinates of the plane. */
  children: ReactNode;
}

/** A plane in which one point is chosen, by pointer or by the arrow keys. */
export function Pad({ label, text, box, value, step, onChange, children }: PadProps) {
  const [left, bottom, right, top] = box;
  const move = (x: number, y: number) =>
    onChange(Math.min(right, Math.max(left, x)), Math.min(top, Math.max(bottom, y)));
  const point = (e: PointerEvent<SVGSVGElement>) => {
    const { x, y, width, height } = e.currentTarget.getBoundingClientRect();
    move(
      left + ((e.clientX - x) / width) * (right - left),
      top - ((e.clientY - y) / height) * (top - bottom),
    );
  };
  const keys: Record<string, [number, number]> = {
    ArrowLeft: [-step, 0],
    ArrowRight: [step, 0],
    ArrowDown: [0, -step],
    ArrowUp: [0, step],
  };
  return (
    <svg
      className={styles.pad}
      viewBox={`${left} ${-top} ${right - left} ${top - bottom}`}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuenow={value.x}
      aria-valuetext={text}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        point(e);
      }}
      onPointerMove={(e) => e.buttons && point(e)}
      onKeyDown={(e) => {
        const by = keys[e.key];
        if (!by) return;
        e.preventDefault();
        move(value.x + by[0], value.y + by[1]);
      }}
    >
      <g transform="scale(1 -1)">
        {children}
        <circle className={styles.point} cx={value.x} cy={value.y} r={(right - left) / 70} />
      </g>
    </svg>
  );
}
