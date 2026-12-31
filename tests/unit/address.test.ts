import { expect, it } from 'vitest';
import { read, write } from '../../src/shell/address';

it('reads what it wrote', () => {
  const settings = { space: 'weeks', sight: '3.20', at: '0.1,-0.2,0,0,1,0' };
  expect(read(write('universe', settings))).toEqual({ exhibit: 'universe', settings });
  expect(write('universe', {})).toBe('#/universe');
});

it.each(['', '#', '#/', '#universe', '#/%%%', '#/a?b&c=%zz&=', '#/universe?space'])(
  'survives the address "%s"',
  (hash) => {
    expect(() => read(hash)).not.toThrow();
  },
);
