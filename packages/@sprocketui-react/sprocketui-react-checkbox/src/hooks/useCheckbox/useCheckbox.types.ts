/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import type { AriaLabelingProps } from '@necto-react/types';
import type { CheckboxOptions } from '@sprocketui-types/checkbox';
import type { InputHTMLAttributes, LabelHTMLAttributes } from 'react';

export interface UseCheckboxOptions extends CheckboxOptions, AriaLabelingProps {
  /** Whether the checkbox is selected (controlled). */
  isSelected?: boolean;

  /** Whether the checkbox starts out selected (uncontrolled). @default false */
  defaultSelected?: boolean;

  /** Whether the checkbox can be focused but not changed. Takes precedence over `readOnly`. */
  isReadOnly?: boolean;

  /** Called when the selection changes. */
  onChange?: (isSelected: boolean) => void;

  /** Whether the checkbox is in the mixed state, shown in place of selected or unselected. */
  isIndeterminate?: boolean;

  /** Whether the checkbox is disabled. Takes precedence over `disabled`. */
  isDisabled?: boolean;

  /** Whether the checkbox must be selected before its form can be submitted. Takes precedence over `required`. */
  isRequired?: boolean;

  /** Whether the checkbox is marked as invalid. */
  isInvalid?: boolean;

  /** Called when the checkbox receives focus. */
  onFocus?: InputHTMLAttributes<HTMLInputElement>['onFocus'];

  /** Called when the checkbox loses focus. */
  onBlur?: InputHTMLAttributes<HTMLInputElement>['onBlur'];
}

export type UseCheckboxReturn = Readonly<{
  /** Props for the label element that wraps the input. */
  labelProps: LabelHTMLAttributes<HTMLLabelElement> & Record<string, unknown>;

  /** Props for the native checkbox input. */
  inputProps: InputHTMLAttributes<HTMLInputElement> & Record<string, unknown>;

  isSelected: boolean;
  isIndeterminate: boolean;
  isPressed: boolean;
  isHovered: boolean;
  isFocused: boolean;
  isFocusVisible: boolean;
  isDisabled: boolean;
  isReadOnly: boolean;
  isRequired: boolean;
  isInvalid: boolean;

  /** Sets the selection. Does nothing while read-only or disabled. */
  setSelected: (isSelected: boolean) => void;

  /** Flips the selection. Does nothing while read-only or disabled. */
  toggle: () => void;
}>;
