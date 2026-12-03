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
    entry: ['src/index.ts']
  },
  test: {
    globals: true,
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
      // CheckboxGroup is unfinished and does not parse yet (see tsconfig.json).
      exclude: ['src/**/*.d.ts', 'src/components/CheckboxGroup/**', 'src/hooks/useCheckboxGroup/**']
    }
  },
  optimizeDeps: {
    include: ['@necto-react/hooks']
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
