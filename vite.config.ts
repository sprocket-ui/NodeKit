/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { defineConfig } from 'vite-plus';

export default defineConfig({
  test: {
    coverage: {
      provider: 'istanbul',
      reporter: ['lcov', 'text']
    },
    projects: ['packages/**/vite.config.*']
  },
  lint: {
    plugins: ['typescript', 'react', 'react-hooks', 'jsx-a11y'],
    ignorePatterns: ['**/node_modules/**', '**/dist/**', '**/coverage/**', '**/__tests__/**'],
    rules: {
      'react-hooks/rules-of-hooks': 'off',
      'typescript/no-explicit-any': 'warn',
      'typescript/no-non-null-assertion': 'warn',
      'react-hooks/exhaustive-deps': 'warn',
      eqeqeq: ['error', 'always', { null: 'ignore' }],
      'no-shadow': 'warn',
      'typescript/ban-ts-comment': 'warn'
    }
  },
  fmt: {
    semi: true,
    printWidth: 100,
    singleQuote: true,
    trailingComma: 'none',
    jsxSingleQuote: false,
    arrowParens: 'always',
    ignorePatterns: [
      '**/*.yml',
      '**/*.json',
      '**/node_modules/**',
      '**/dist/**',
      '**/coverage/**',
      '**/CHANGELOG.md'
    ]
  },
  staged: {
    '**/package.json': "bash -c 'pnpm install --frozen-lockfile --ignore-scripts'",
    '*.{js,ts,jsx,tsx}': 'vp check --fix',
    '**/*.md': 'pnpm exec markdownlint-cli2',
    '**/*.{yml,yaml}': 'pnpm exec yamllint'
  }
});
