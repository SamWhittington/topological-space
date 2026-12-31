import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const only = (files, ...patterns) => ({
  files: [files],
  rules: { 'no-restricted-imports': ['error', { patterns }] },
});

export default tseslint.config(
  { ignores: ['dist', 'playwright-report', 'test-results'] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ['**/*.{ts,tsx}'],
    languageOptions: { globals: globals.browser },
    plugins: { 'react-hooks': reactHooks },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'max-lines': ['error', { max: 200, skipBlankLines: true, skipComments: true }],
    },
  },
  { files: ['tests/**', 'e2e/**'], rules: { 'max-lines': 'off' } },
  // The mathematics stands alone, the engines know only it, and exhibits do not know one another.
  only('src/maths/**', '../*', 'three*', 'react*'),
  only('src/engines/**', 'react*', '../shell/*', '../exhibits/*'),
  only('src/exhibits/*/**', '../*/*', '!../../*/*', '!../../*'),
);
