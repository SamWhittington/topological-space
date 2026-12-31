import { expect, it } from 'vitest';
import { ALL_CLAIMS } from '../../src/exhibits/universe/claims';

const files = import.meta.glob<string>('./*.test.ts', {
  query: '?raw',
  import: 'default',
  eager: true,
});
const tests = Object.values(files).join('\n');

it.each(ALL_CLAIMS)('rests on something: $text', ({ status, source, test }) => {
  if (status === 'checked') {
    expect(test, 'names the test that computes it').toBeTruthy();
    expect(tests).toContain(`'${test}'`);
  } else {
    expect(source?.cite, 'names its source').toBeTruthy();
    expect(source?.url).toMatch(/^https:\/\//);
  }
});
