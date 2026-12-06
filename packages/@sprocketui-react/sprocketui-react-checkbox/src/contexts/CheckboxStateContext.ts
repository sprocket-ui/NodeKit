/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import { createContext } from 'react';

import type { Context } from 'react';
import type { CheckboxRenderProps } from '../components/Checkbox/Checkbox.types';

// The state of the nearest checkbox, read by the parts rendered inside it.
export const CheckboxStateContext: Context<CheckboxRenderProps | null> =
  createContext<CheckboxRenderProps | null>(null);
