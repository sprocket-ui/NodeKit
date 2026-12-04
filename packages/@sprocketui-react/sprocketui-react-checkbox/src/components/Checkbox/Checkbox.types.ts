/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import type { Ref } from 'react';
import type { RenderProps } from '@necto-react/types';
import type { StateResult } from '@necto-react/state';
import type { UseCheckboxOptions } from '../../hooks';

/**
 * The state passed to a checkbox's render functions, and to the parts inside it.
 */
export interface CheckboxRenderProps {
  /** Whether the checkbox is selected. */
  isSelected: boolean;

  /** Whether the checkbox is in the mixed state. */
  isIndeterminate: boolean;

  /** Whether the pointer is over the checkbox. */
  isHovered: boolean;

  /** Whether the checkbox is being pressed. */
  isPressed: boolean;

  /** Whether the checkbox has focus. */
  isFocused: boolean;

  /** Whether the checkbox has focus that should be shown, such as from the keyboard. */
  isFocusVisible: boolean;

  /** Whether the checkbox is disabled. */
  isDisabled: boolean;

  /** Whether the checkbox can be focused but not changed. */
  isReadOnly: boolean;

  /** Whether the checkbox is marked as invalid. */
  isInvalid: boolean;

  /** Whether the checkbox must be selected before its form can be submitted. */
  isRequired: boolean;
}

/**
 * Props for the Checkbox component.
 */
export interface CheckboxProps extends RenderProps<CheckboxRenderProps>, UseCheckboxOptions {
  /** Selection state to use in place of the checkbox's own. */
  state?: Pick<StateResult<boolean>, 'value' | 'set'>;

  /** A ref to the native input element. The component's own ref is the label. */
  inputRef?: Ref<HTMLInputElement>;

  // Slot values for React rendering.
  slot?: string | null;
}
