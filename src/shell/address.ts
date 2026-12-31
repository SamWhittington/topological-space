/** The address says which exhibit is open and how it is set: #/universe?space=weeks&sight=3.2 */
import { useEffect, useState } from 'react';

export type Settings = Record<string, string>;

export function read(hash: string): { exhibit: string; settings: Settings } {
  const [path, query] = hash.replace(/^#\/?/, '').split('?');
  return { exhibit: path, settings: Object.fromEntries(new URLSearchParams(query)) };
}

export function write(exhibit: string, settings: Settings): string {
  const query = new URLSearchParams(settings).toString();
  return `#/${exhibit}${query && `?${query}`}`;
}

/** The hash that the visitor came with or typed; what we record in it ourselves is no news. */
export function useHash(): string {
  const [hash, setHash] = useState(location.hash);
  useEffect(() => {
    const changed = () => setHash(location.hash);
    addEventListener('hashchange', changed);
    return () => removeEventListener('hashchange', changed);
  }, []);
  return hash;
}

export const record = (hash: string) => history.replaceState(null, '', hash);
