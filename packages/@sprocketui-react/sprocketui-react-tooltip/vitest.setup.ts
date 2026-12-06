/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

// oxlint-disable typescript/no-explicit-any -- Explicit any is okay here.

import { beforeEach } from 'vite-plus/test';

beforeEach((): void => {
  (globalThis as any).IS_REACT_ACT_ENVIRONMENT = false;
});
