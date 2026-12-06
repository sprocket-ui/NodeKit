/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { env } from 'node:process';
import { resolve } from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite-plus';
import { playwright } from 'vite-plus/test/browser-playwright';

export default defineConfig({
  plugins: [react()],
  pack: {
    entry: ['src/index.ts'],
    define: {
      __DEV__: 'process.env.NODE_ENV !== "production"'
    }
  },
  define: {
    __DEV__: 'true'
  },
  test: {
    globals: true,
    setupFiles: ['./vitest.setup.ts'],
    passWithNoTests: true,
    browser: {
      enabled: true,
      headless: !env.HEADED,
      provider: playwright(),
      screenshotFailures: false,
      instances: [
        {
          browser: 'chromium'
        },
        {
          browser: 'firefox'
        },
        {
          browser: 'webkit'
        }
      ]
    },
    coverage: {
      provider: 'istanbul',
      reporter: ['lcov', 'text'],
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/**/*.d.ts']
    }
  },
  optimizeDeps: {
    include: [
      '@necto/dom',
      '@necto/assert',
      '@necto/mergers',
      '@necto/strings',
      '@necto-react/hooks',
      '@necto-react/state',
      '@necto-react/components',
      '@testing-library/react',
      '@testing-library/jest-dom'
    ]
  },
  resolve: {
    alias: [
      {
        find: /^@sprocketui-react\/checkbox\/(.*)$/,
        replacement: resolve(__dirname, 'src/$1')
      },
      {
        find: '@sprocketui-react/checkbox',
        replacement: resolve(__dirname, 'src/index.ts')
      }
    ]
  }
});
