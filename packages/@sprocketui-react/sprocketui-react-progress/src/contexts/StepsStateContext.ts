/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import { createContext } from 'react';

import type { Context } from 'react';
import type { UseStepsReturn } from '../hooks/useSteps/useSteps.types';

export const StepsStateContext: Context<Omit<UseStepsReturn, 'stepsProps'> | null> =
  createContext<Omit<UseStepsReturn, 'stepsProps'> | null>(null);
