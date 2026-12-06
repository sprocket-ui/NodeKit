/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import { createContext } from 'react';

import type { Context } from 'react';
import type { ProgressProps } from '../components/Progress/Progress.types';

export const ProgressContext: Context<Partial<ProgressProps> | null> =
  createContext<Partial<ProgressProps> | null>(null);
