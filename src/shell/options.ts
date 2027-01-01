/** The settings of an exhibit: values of its own, read from the address and recorded in it. */
import { useEffect, useState } from 'react';
import type { ExhibitProps } from '../exhibits';

type Options = Record<string, string | number | boolean>;

/** The address is written this long (ms) after the last change: browsers refuse a flood. */
const PAUSE = 400;

/** Values as in the address where they make sense, or else those at the start. */
export function readOptions<T extends Options>(defaults: T, settings: Record<string, string>): T {
  const read = Object.entries(defaults).map(([key, usual]) => {
    const text = settings[key];
    if (text === undefined) return [key, usual];
    if (typeof usual === 'boolean') return [key, text === 'on'];
    if (typeof usual === 'string') return [key, text];
    return [key, text !== '' && Number.isFinite(Number(text)) ? Number(text) : usual];
  });
  return Object.fromEntries(read) as T;
}

/** What differs from the start, as the address holds it. */
export function writeOptions<T extends Options>(defaults: T, options: T): Record<string, string> {
  return Object.fromEntries(
    Object.entries(options)
      .filter(([key, value]) => value !== defaults[key])
      .map(([key, value]) => [
        key,
        typeof value === 'boolean'
          ? value
            ? 'on'
            : 'off'
          : typeof value === 'number'
            ? `${+value.toFixed(4)}`
            : value,
      ]),
  );
}

export function useOptions<T extends Options>(
  defaults: T,
  { settings, onSettings }: ExhibitProps,
): [T, (patch: Partial<T>) => void] {
  const [options, setOptions] = useState(() => readOptions(defaults, settings));
  useEffect(() => {
    const timer = setTimeout(() => onSettings(writeOptions(defaults, options)), PAUSE);
    return () => clearTimeout(timer);
  });
  return [options, (patch) => setOptions((old) => ({ ...old, ...patch }))];
}

/** A number, or the nearest end of its range. */
export const within = (x: number, low: number, high: number) => Math.min(high, Math.max(low, x));
