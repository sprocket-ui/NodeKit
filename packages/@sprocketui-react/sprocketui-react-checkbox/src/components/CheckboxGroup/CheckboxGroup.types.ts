/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import type { ElementType } from 'react';
import type { RenderProps } from '@necto-react/types';
import type {
  UseCheckboxGroupOptions,
  CheckboxGroupStateInput
} from '../../hooks/useCheckboxGroup/useCheckboxGroup.types';

/**
 * The state passed to a checkbox group's render functions.
 */
export interface CheckboxGroupRenderProps {
  /** The values of the selected checkboxes. */
  value: readonly string[];

  /** Whether every checkbox in the group is disabled. */
  isDisabled: boolean;

  /** Whether the checkboxes can be focused but not changed. */
  isReadOnly: boolean;

  /** Whether the group is marked as invalid. */
  isInvalid: boolean;

  /** Whether at least one checkbox must be selected. */
  isRequired: boolean;
}

/**
 * Props for the CheckboxGroup component.
 */
export interface CheckboxGroupProps
  extends RenderProps<CheckboxGroupRenderProps>, UseCheckboxGroupOptions {
  /** The element to render. @default "div" */
  as?: ElementType;

  /** Selection state to use in place of the group's own. */
  state?: CheckboxGroupStateInput;

  // Slot values for React rendering.
  slot?: string | null;
}
