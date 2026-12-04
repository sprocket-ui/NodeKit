/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import type { StateResult } from '@necto-react/state';
import type { FocusEvent, HTMLAttributes } from 'react';
import type { AriaLabelingProps } from '@necto-react/types';
import type { CheckboxGroupOptions } from '@sprocketui-types/checkbox';

export interface UseCheckboxGroupOptions extends CheckboxGroupOptions, AriaLabelingProps {
  /** Whether every checkbox in the group is disabled. Takes precedence over `disabled`. */
  isDisabled?: boolean;

  /** Whether the checkboxes can be focused but not changed. Takes precedence over `readOnly`. */
  isReadOnly?: boolean;

  /** Whether at least one checkbox must be selected. Takes precedence over `required`. */
  isRequired?: boolean;

  /** Whether the group is marked as invalid. */
  isInvalid?: boolean;

  /** Called with the selected values when the selection changes. */
  onChange?: (value: string[]) => void;

  /** Called when focus moves into the group. */
  onFocus?: (event: FocusEvent) => void;

  /** Called when focus leaves the group. */
  onBlur?: (event: FocusEvent) => void;

  /** Called when focus moves into or out of the group. */
  onFocusChange?: (isFocusWithin: boolean) => void;
}

/**
 * The selection a checkbox group holds, and the functions that change it.
 */
export type CheckboxGroupState = Readonly<{
  /** The values of the selected checkboxes. */
  value: readonly string[];

  /** Whether the checkbox with this value is selected. */
  isSelected: (value: string) => boolean;

  /** Replaces the selection. Does nothing while disabled or read-only. */
  setValue: (value: string[]) => void;

  /** Selects the checkbox with this value. */
  addValue: (value: string) => void;

  /** Clears the checkbox with this value. */
  removeValue: (value: string) => void;

  /** Flips the checkbox with this value. */
  toggleValue: (value: string) => void;

  /** The name each checkbox submits with the form. */
  name: string | undefined;

  /** The id of the form the checkboxes belong to. */
  form: string | undefined;

  isDisabled: boolean;
  isReadOnly: boolean;
  isRequired: boolean;
  isInvalid: boolean;
}>;

export type UseCheckboxGroupReturn = CheckboxGroupState &
  Readonly<{
    /** Props for the element that wraps the checkboxes. */
    checkboxGroupProps: HTMLAttributes<HTMLElement> & Record<string, unknown>;
  }>;

/** A state a checkbox group can be driven by in place of managing its own. */
export type CheckboxGroupStateInput = Pick<StateResult<string[]>, 'value' | 'set'>;
