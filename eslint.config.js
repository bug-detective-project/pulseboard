// ESLint for PulseBoard (api and web). ESLint also formats the TS/JS files: the @stylistic rules
// are fixed on save in VS Code (.vscode/settings.json), with `semi` off. Every other file (JSON,
// CSS, Markdown) is formatted by Prettier (.prettierrc.json).
import js from '@eslint/js';
import eslintReact from '@eslint-react/eslint-plugin';
import stylistic from '@stylistic/eslint-plugin';
import reactHooks from 'eslint-plugin-react-hooks';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig([
  // next-env.d.ts and .next/ are written by Next.js, never edited.
  globalIgnores(['**/node_modules/', '**/dist/', '**/.next/', 'web/next-env.d.ts']),
  js.configs.recommended,
  tseslint.configs.recommended,
  stylistic.configs.customize({
    indent: 2,
    quotes: 'single',
    semi: true,
    jsx: true,
    braceStyle: '1tbs',
    commaDangle: 'always-multiline',
    arrowParens: true,
  }),
  {
    rules: {
      '@stylistic/semi': 'off',
      // Conditional JSX keeps the usual `cond ? (<A />) : (<B />)` layout.
      '@stylistic/multiline-ternary': ['error', 'always-multiline', { ignoreJSX: true }],
      // Text and inline elements stay on one line ("Total: <b>…</b>").
      '@stylistic/jsx-one-expression-per-line': 'off',
      // JSX passed as a prop needs no parentheses.
      '@stylistic/jsx-wrap-multilines': [
        'error',
        {
          declaration: 'parens-new-line',
          assignment: 'parens-new-line',
          return: 'parens-new-line',
          arrow: 'parens-new-line',
          condition: 'parens-new-line',
          logical: 'parens-new-line',
          prop: 'ignore',
        },
      ],
      // A leading underscore marks a parameter a signature needs (a callback that ignores its first one).
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrorsIgnorePattern: '^_' }],
    },
  },
  {
    files: ['**/*.{js,mjs,ts,mts}'],
    ignores: ['web/app/**', 'web/components/**', 'web/lib/**'],
    languageOptions: { globals: globals.node },
  },
  {
    files: ['web/**/*.{ts,tsx}'],
    extends: [eslintReact.configs['recommended-typescript'], reactHooks.configs.flat['recommended-latest']],
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    rules: {
      'react-hooks/exhaustive-deps': 'warn',
      '@eslint-react/exhaustive-deps': 'warn',
    },
  },
]);
