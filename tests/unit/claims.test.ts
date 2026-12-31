import { expect, it } from 'vitest';
import type { Claim } from '../../src/shell/Claims';

const files = import.meta.glob<string>('./*.test.ts', {
  query: '?raw',
  import: 'default',
  eager: true,
});
const tests = Object.values(files).join('\n');

/** Every list of claims that any exhibit exports, so that none is left out. */
const modules = import.meta.glob<Record<string, unknown>>('../../src/exhibits/*/claims.ts', {
  eager: true,
});
const isClaim = (x: unknown): x is Claim =>
  typeof x === 'object' && x !== null && 'text' in x && 'status' in x;
const found = (x: unknown): Claim[] =>
  isClaim(x) ? [x] : typeof x === 'object' && x ? Object.values(x).flatMap(found) : [];
const claims = Object.values(modules).flatMap(found);

it.each(claims)('rests on something: $text', ({ status, source, test }) => {
  if (status === 'checked') {
    expect(test, 'names the test that computes it').toBeTruthy();
    expect(tests).toContain(`'${test}'`);
  } else {
    expect(source?.cite, 'names its source').toBeTruthy();
    expect(source?.url).toMatch(/^https:\/\//);
  }
});
