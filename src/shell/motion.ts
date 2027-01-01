/** What moving pictures share. */

/** Whether the visitor has asked for little movement. */
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Between two reports of a picture to its page (ms). */
const PAUSE = 100;

/** Passes on what it is told, but only so often: the page need not follow every frame. */
export function seldom<T>(tell: (news: T) => void): (news: T) => void {
  let last = -Infinity;
  return (news) => {
    const now = performance.now();
    if (now - last < PAUSE) return;
    last = now;
    tell(news);
  };
}
