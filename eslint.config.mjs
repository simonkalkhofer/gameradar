import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import prettier from 'eslint-config-prettier';

export default tseslint.config(
  {
    ignores: ['**/dist/**', '**/node_modules/**', '**/coverage/**', 'graphify-out/**'],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    // TypeScript checks undefined identifiers itself; plain JS/MJS/CJS files use Node globals.
    rules: { 'no-undef': 'off' },
  },
  {
    files: ['**/*.cjs'],
    rules: { '@typescript-eslint/no-require-imports': 'off' },
  },
  prettier,
);
