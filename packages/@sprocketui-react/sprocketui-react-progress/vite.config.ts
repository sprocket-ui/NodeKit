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
import { codecovRollupPlugin } from '@codecov/rollup-plugin';
import { playwright } from 'vite-plus/test/browser-playwright';

export default defineConfig({
  plugins: [react()],
  pack: {
    entry: ['src/index.ts'],
    plugins: [
      codecovRollupPlugin({
        enableBundleAnalysis: env.CODECOV_TOKEN !== undefined,
        bundleName: '@sprocketui-react/progress',
        uploadToken: env.CODECOV_TOKEN,
        telemetry: false
      })
    ],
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
    include: ['@necto-react/hooks']
  },
  resolve: {
    alias: [
      {
        find: /^@sprocketui-react\/progress\/(.*)$/,
        replacement: resolve(__dirname, 'src/$1')
      },
      {
        find: '@sprocketui-react/progress',
        replacement: resolve(__dirname, 'src/index.ts')
      }
    ]
  }
});
