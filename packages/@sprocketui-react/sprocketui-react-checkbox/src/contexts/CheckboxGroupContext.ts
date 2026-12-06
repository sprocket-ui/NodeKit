/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import { createContext } from 'react';

import type { Context } from 'react';
import type { CheckboxGroupState } from '../hooks/useCheckboxGroup/useCheckboxGroup.types';

// The state of the nearest checkbox group, read by the checkboxes inside it.
export const CheckboxGroupContext: Context<CheckboxGroupState | null> =
  createContext<CheckboxGroupState | null>(null);
