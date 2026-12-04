/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import { createContext } from 'react';

import type { Context } from 'react';
import type { CheckboxProps } from '../components/Checkbox/Checkbox.types';

// Props a parent can supply to the checkboxes inside it.
export const CheckboxContext: Context<Partial<CheckboxProps> | null> =
  createContext<Partial<CheckboxProps> | null>(null);
