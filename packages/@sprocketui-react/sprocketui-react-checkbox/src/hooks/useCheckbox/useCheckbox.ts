/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

'use client';

import { defu } from 'defu';
import { assert } from '@necto/assert';
import { mergeProps } from '@necto/mergers';
import { useLocalState } from '@necto-react/state';
import { useMemo, useEffect, useCallback } from 'react';
import { useHover, useAriaProps, useFocusRing, useEventCallback } from '@necto-react/hooks';

import type { EventCallback } from '@necto-react/hooks';
import type { StateResult, LocalStateResult } from '@necto-react/state';
import type { UseCheckboxReturn, UseCheckboxOptions } from './useCheckbox.types';
import type { RefObject, MouseEvent, ChangeEvent, KeyboardEvent, AriaAttributes } from 'react';

/**
 * React hook that provides the props and state for a headless checkbox built
 * on a native checkbox input wrapped in a label.
 *
 * @param {UseCheckboxOptions} props - The props for configuring the checkbox's state and behavior.
 * @param {RefObject<HTMLInputElement | null>} ref - The ref to the native input element.
 * @param {StateResult<boolean>} [state] - Selection state to use in place of the hook's own.
 *   Only `value` and `set` are read, so any necto state or a plain `{ value, set }` works.
 * @returns {UseCheckboxReturn} Props for the label and the input, and the checkbox's current state.
 */
export function useCheckbox(
  props: UseCheckboxOptions,
  ref: RefObject<HTMLInputElement | null>,
  state?: Pick<StateResult<boolean>, 'value' | 'set'>
): UseCheckboxReturn {
  const {
    id,
    name,
    form,
    value,
    autoFocus,
    isInvalid,
    isDisabled,
    isReadOnly,
    isRequired,
    isIndeterminate,
    defaultSelected,
    isSelected: controlledSelected,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    'aria-describedby': ariaDescribedBy,
    'aria-errormessage': ariaErrorMessage,

    // Callbacks
    onBlur,
    onFocus,
    onChange
  } = defu(props, {
    isInvalid: false,
    isIndeterminate: false,
    defaultSelected: false,
    isDisabled: props.disabled ?? false,
    isRequired: props.required ?? false,
    isReadOnly: props.readOnly ?? false
  });

  const isInteractive: boolean = !isDisabled && !isReadOnly;
  const isControlled: boolean = controlledSelected !== undefined;

  const initialState: LocalStateResult<boolean> = useLocalState(
    state ? state.value : isControlled ? !!controlledSelected : defaultSelected
  );

  const controlledState: LocalStateResult<boolean> = useLocalState(isControlled);

  assert(
    !!state || controlledState.value === isControlled,
    __DEV__
      ? '[sprocket-react.checkbox] SPR0701: Checkbox changed from ' +
          `${controlledState.value ? 'controlled' : 'uncontrolled'} to ` +
          `${isControlled ? 'controlled' : 'uncontrolled'}. ` +
          'Use either "isSelected" or "defaultSelected" for the lifetime of the component.'
      : '[sprocket-react.checkbox] SPR0701: https://sprocketui.com/docs/errors?variant=react#SPR0701'
  );

  const pressedState: LocalStateResult<boolean> = useLocalState(false);
  const selectedState: LocalStateResult<boolean> = useLocalState(defaultSelected);

  const isSelected: boolean = state
    ? state.value
    : isControlled
      ? !!controlledSelected
      : selectedState.value;

  const setSelected = useCallback(
    (selected: boolean): void => {
      if (!isInteractive || selected === isSelected) {
        return;
      }

      if (state) {
        state.set(selected);
      } else if (!isControlled) {
        selectedState.set(selected);
      }

      onChange?.(selected);
    },
    [state, isInteractive, isSelected, isControlled, selectedState, onChange]
  );

  const toggle = useCallback((): void => setSelected(!isSelected), [setSelected, isSelected]);

  const { hoverProps, isHovered } = useHover({
    isDisabled: !isInteractive
  });

  const { isFocused, focusProps, isFocusVisible } = useFocusRing({
    autoFocus
  });

  useEffect(() => {
    if (ref.current) {
      ref.current.indeterminate = isIndeterminate;
    }
  });

  const onReset: EventCallback<[], void> = useEventCallback((): void =>
    setSelected(initialState.value)
  );

  useEffect(() => {
    const formElement: HTMLFormElement | null | undefined = ref.current?.form;

    if (!formElement) {
      return;
    }

    formElement.addEventListener('reset', onReset);

    return (): void => formElement.removeEventListener('reset', onReset);
  }, [ref, onReset]);

  const onInputChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>): void => {
      event.stopPropagation();
      setSelected(event.target.checked);
    },
    [setSelected]
  );

  const onClick = useCallback(
    (event: MouseEvent<HTMLInputElement>): void => {
      if (isReadOnly) {
        event.preventDefault();
      }
    },
    [isReadOnly]
  );

  const onKeyDown = useCallback(
    (event: KeyboardEvent<HTMLInputElement>): void => {
      if (event.key === ' ' && isInteractive) {
        pressedState.set(true);
      }
    },
    [isInteractive, pressedState]
  );

  const onKeyUp = useCallback(
    (event: KeyboardEvent<HTMLInputElement>): void => {
      if (event.key === ' ') {
        pressedState.set(false);
      }
    },
    [pressedState]
  );

  const pressProps = useMemo(
    () => ({
      onPointerDown: (): void => {
        if (isInteractive) {
          pressedState.set(true);
        }
      },
      onPointerUp: (): void => pressedState.set(false),
      onPointerLeave: (): void => pressedState.set(false),
      onPointerCancel: (): void => pressedState.set(false)
    }),
    [isInteractive, pressedState]
  );

  const states = {
    hover: isHovered,
    focus: isFocused,
    invalid: isInvalid,
    required: isRequired,
    selected: isSelected,
    disabled: isDisabled,
    readonly: isReadOnly,
    pressed: pressedState.value,
    indeterminate: isIndeterminate,
    'focus-visible': isFocusVisible
  } as const;

  const activeStates: string[] = Object.entries(states)
    .filter(([, on]) => on)
    .map(([key]) => key);

  const dataAttributes: Record<string, string | undefined> = Object.fromEntries(
    Object.entries(states).map(([key, on]) => [`data-${key}`, on ? 'true' : undefined])
  );

  dataAttributes['data-sprocket-state'] =
    activeStates.length > 0 ? activeStates.join(' ') : undefined;

  const labelProps: Record<string, any> = mergeProps(hoverProps, pressProps, dataAttributes, {
    onMouseDown: (event: MouseEvent<HTMLLabelElement>): void => {
      if (event.target !== ref.current) {
        event.preventDefault();
      }
    },
    onClick: (): void => {
      if (!isDisabled && document.activeElement !== ref.current) {
        ref.current?.focus({
          preventScroll: true
        });
      }
    }
  });

  const ariaProps: AriaAttributes = useAriaProps({
    isInvalid,
    isReadOnly,
    label: ariaLabel,
    labelledBy: ariaLabelledBy,
    describedBy: ariaDescribedBy,
    errorMessage: ariaErrorMessage
  });

  const inputProps: Record<string, any> = mergeProps(focusProps, ariaProps, {
    id,
    name,
    form,
    value,
    onBlur,
    onFocus,
    onKeyUp,
    onClick,
    onKeyDown,
    type: 'checkbox',
    checked: isSelected,
    disabled: isDisabled,
    required: isRequired,
    onChange: onInputChange
  });

  return {
    toggle,
    labelProps,
    isSelected,
    inputProps,
    isHovered,
    isFocused,
    isDisabled,
    isReadOnly,
    isRequired,
    isInvalid,
    setSelected,
    isFocusVisible,
    isIndeterminate,
    isPressed: pressedState.value
  } satisfies UseCheckboxReturn;
}
