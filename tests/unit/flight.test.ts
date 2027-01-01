import { describe, expect, it } from 'vitest';
import { IDENTITY, type Mat } from '../../src/maths/geometry';
import { Flight } from '../../src/shell/flight';

/** A craft in flat space, 1 to the unit, and the element that takes its keys. */
function craft() {
  const host = new EventTarget();
  let touches = 0;
  const flight = new Flight(
    0,
    1,
    IDENTITY,
    (pose) => pose,
    false,
    () => touches++,
  );
  flight.listen(host as unknown as HTMLElement);
  const key = (type: 'keydown' | 'keyup', code = 'KeyW') =>
    host.dispatchEvent(Object.assign(new Event(type), { code }));
  const rest = () => {
    for (let i = 0; i < 400; i++) flight.advance(1 / 60);
    return flight.pose;
  };
  return { flight, key, rest, touches: () => touches };
}
/** How far it has come from where it was. */
const gone = (pose: Mat) => Math.hypot(pose[0][3], pose[1][3], pose[2][3]);

describe('the keys that fly the craft', () => {
  it('move it also when they go down and up between two frames', () => {
    const { key, rest, touches } = craft();
    key('keydown');
    key('keyup');
    expect(gone(rest())).toBeCloseTo(0.07, 5);
    expect(touches()).toBe(2);
  });

  it('move it by the time that they are held, and the tap is not counted on top', () => {
    const { flight, key, rest } = craft();
    key('keydown');
    // The keyboard repeats a key that is held.
    for (let i = 0; i < 30; i++) {
      flight.advance(1 / 60);
      key('keydown');
    }
    key('keyup');
    expect(gone(rest())).toBeCloseTo(0.35, 5);
  });

  it('leave it alone when no key of theirs is down', () => {
    const { key, rest } = craft();
    key('keyup');
    key('keydown', 'KeyX');
    key('keyup', 'KeyX');
    expect(gone(rest())).toBe(0);
  });
});
