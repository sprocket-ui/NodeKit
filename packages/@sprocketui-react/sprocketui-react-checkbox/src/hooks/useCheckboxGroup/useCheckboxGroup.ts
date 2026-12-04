/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

'use client';

import { defu } from 'defu';
import { useCallback } from 'react';
import { assert } from '@necto/assert';
import { mergeProps } from '@necto/mergers';
import { useLocalState } from '@necto-react/state';
import { useAriaProps, useLatestRef, useFocusWithin, useEventCallback } from '@necto-react/hooks';

import type {
  UseCheckboxGroupReturn,
  UseCheckboxGroupOptions,
  CheckboxGroupStateInput
} from './useCheckboxGroup.types';
import type { RefObject, AriaAttributes } from 'react';
import type { LocalStateResult } from '@necto-react/state';

/**
 * React hook that provides the props and state for a group of checkboxes that
 * share one list of selected values.
 *
 * @param {UseCheckboxGroupOptions} props - The props for configuring the group's state and behavior.
 * @param {CheckboxGroupStateInput} [state] - Selection state to use in place of the hook's own.
 *   Only `value` and `set` are read, so any necto state or a plain `{ value, set }` works.
 * @returns {UseCheckboxGroupReturn} Props for the group element, and the group's current state.
 */
export function useCheckboxGroup(
  props: UseCheckboxGroupOptions,
  state?: CheckboxGroupStateInput
): UseCheckboxGroupReturn {
  const {
    id,
    name,
    form,
    isInvalid,
    isDisabled,
    isReadOnly,
    isRequired,
    defaultValue,
    value: controlledValue,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    'aria-describedby': ariaDescribedBy,
    'aria-errormessage': ariaErrorMessage,

    // Callbacks
    onBlur,
    onFocus,
    onChange,
    onFocusChange
  } = defu(props, {
    isInvalid: false,
    isDisabled: props.disabled ?? false,
    isRequired: props.required ?? false,
    isReadOnly: props.readOnly ?? false
  });

  const isControlled: boolean = controlledValue !== undefined;

  const controlledState: LocalStateResult<boolean> = useLocalState(isControlled);

  assert(
    !!state || controlledState.value === isControlled,
    __DEV__
      ? '[sprocket-react.checkbox] SPR0703: CheckboxGroup changed from ' +
          `${controlledState.value ? 'controlled' : 'uncontrolled'} to ` +
          `${isControlled ? 'controlled' : 'uncontrolled'}. ` +
          'Use either "value" or "defaultValue" for the lifetime of the component.'
      : '[sprocket-react.checkbox] SPR0703: https://sprocketui.com/docs/errors?variant=react#SPR0703'
  );

  const valueState: LocalStateResult<string[]> = useLocalState<string[]>(defaultValue ?? []);

  const value: readonly string[] = state
    ? state.value
    : isControlled
      ? (controlledValue as string[])
      : valueState.value;

  const latestValue: RefObject<readonly string[]> = useLatestRef<readonly string[]>(value);

  const setValue = useEventCallback((next: string[]): void => {
    if (isDisabled || isReadOnly) {
      return;
    }

    latestValue.current = next;

    if (state) {
      state.set(next);
    } else if (!isControlled) {
      valueState.set(next);
    }

    onChange?.(next);
  });

  const isSelected = useCallback((item: string): boolean => value.includes(item), [value]);

  const addValue = useEventCallback((item: string): void => {
    if (!latestValue.current.includes(item)) {
      setValue([...latestValue.current, item]);
    }
  });

  const removeValue = useEventCallback((item: string): void => {
    if (latestValue.current.includes(item)) {
      setValue(latestValue.current.filter((selected: string): boolean => selected !== item));
    }
  });

  const toggleValue = useEventCallback((item: string): void =>
    latestValue.current.includes(item) ? removeValue(item) : addValue(item)
  );

  const { focusWithinProps } = useFocusWithin({
    onBlurWithin: onBlur,
    onFocusWithin: onFocus,
    onFocusWithinChange: onFocusChange
  });

  const ariaProps: AriaAttributes = useAriaProps({
    isInvalid,
    isDisabled,
    isReadOnly,
    isRequired,
    label: ariaLabel,
    labelledBy: ariaLabelledBy,
    describedBy: ariaDescribedBy,
    errorMessage: ariaErrorMessage
  });

  const states = {
    disabled: isDisabled,
    readonly: isReadOnly,
    invalid: isInvalid,
    required: isRequired
  } as const;

  const activeStates: string[] = Object.entries(states)
    .filter(([, on]) => on)
    .map(([key]) => key);

  const dataAttributes: Record<string, string | undefined> = Object.fromEntries(
    Object.entries(states).map(([key, on]) => [`data-${key}`, on ? 'true' : undefined])
  );

  dataAttributes['data-sprocket-state'] =
    activeStates.length > 0 ? activeStates.join(' ') : undefined;

  const checkboxGroupProps: Record<string, any> = mergeProps(
    focusWithinProps,
    ariaProps,
    dataAttributes,
    {
      id,
      role: 'group'
    }
  );

  return {
    name,
    form,
    value,
    setValue,
    addValue,
    isSelected,
    removeValue,
    toggleValue,
    isInvalid,
    isDisabled,
    isReadOnly,
    isRequired,
    checkboxGroupProps
  } satisfies UseCheckboxGroupReturn;
}
