/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

// oxlint-disable typescript/no-explicit-any -- Context props and render values are loosely typed.
// oxlint-disable react-hooks/rules-of-hooks -- Internal Fn pattern, called via forwardRef.

'use client';

import { assert } from '@necto/assert';
import { kebabCase } from '@necto/strings';
import { matchElementRect } from '@necto/dom';
import { mergeProps, mergeRefs } from '@necto/mergers';
import { useRef, useMemo, forwardRef, useContext } from 'react';
import { VisuallyHidden, Primitive } from '@necto-react/components';
import { useRenderer, useContextProps, useEventCallback } from '@necto-react/hooks';

import { useCheckbox } from '../../hooks';
import { CHECKBOX_NAME, CHECKBOX_CONTROL_ATTRIBUTE } from '../../constants';
import { CheckboxIndicator } from '../CheckboxIndicator';
import { CheckboxContext, CheckboxGroupContext, CheckboxStateContext } from '../../contexts';

import type {
  RefObject,
  ForwardedRef,
  ReactElement,
  RefAttributes,
  ForwardRefExoticComponent
} from 'react';
import type { UseRendererReturn } from '@necto-react/hooks';
import type { CheckboxProps, CheckboxRenderProps } from './Checkbox.types';
import type { CheckboxGroupState } from '../../hooks/useCheckboxGroup/useCheckboxGroup.types';

/**
 * @internal
 * Internal render function for the Checkbox component.
 */
function CheckboxFn(props: CheckboxProps, ref: ForwardedRef<HTMLLabelElement>): ReactElement {
  [props, ref] = useContextProps({ props, ref, context: CheckboxContext as any });

  const { slot, state, value, inputRef } = props;
  const internalRef: RefObject<HTMLInputElement | null> = useRef<HTMLInputElement>(null);
  const hiddenRef: RefObject<HTMLElement | null> = useRef<HTMLElement>(null);

  const group: CheckboxGroupState | null = useContext(CheckboxGroupContext);

  assert(
    !group || value !== undefined,
    __DEV__
      ? '[sprocket-react.checkbox] SPR0704: A Checkbox inside a CheckboxGroup needs a "value", ' +
          'which is how the group tells its checkboxes apart.'
      : '[sprocket-react.checkbox] SPR0704: https://sprocketui.com/docs/errors?variant=react#SPR0704'
  );

  const groupState = useMemo(
    () =>
      group && value !== undefined
        ? {
            value: group.isSelected(value),
            set: (isSelected: boolean): void =>
              isSelected ? group.addValue(value) : group.removeValue(value)
          }
        : undefined,
    [group, value]
  );

  const groupProps: Partial<CheckboxProps> = group
    ? {
        name: props.name ?? group.name,
        form: props.form ?? group.form,
        isInvalid: props.isInvalid ?? group.isInvalid,
        isDisabled: group.isDisabled || props.isDisabled,
        isReadOnly: group.isReadOnly || props.isReadOnly,
        isRequired: props.isRequired ?? (group.isRequired && group.value.length === 0)
      }
    : {};

  const {
    labelProps,
    inputProps,
    isSelected,
    isIndeterminate,
    isHovered,
    isPressed,
    isFocused,
    isFocusVisible,
    isDisabled,
    isReadOnly,
    isInvalid,
    isRequired
  } = useCheckbox({ ...props, ...groupProps }, internalRef, state ?? groupState);

  const values: CheckboxRenderProps = useMemo(
    () => ({
      isSelected,
      isIndeterminate,
      isHovered,
      isPressed,
      isFocused,
      isFocusVisible,
      isDisabled,
      isReadOnly,
      isInvalid,
      isRequired
    }),
    [
      isSelected,
      isIndeterminate,
      isHovered,
      isPressed,
      isFocused,
      isFocusVisible,
      isDisabled,
      isReadOnly,
      isInvalid,
      isRequired
    ]
  );

  const renderProps: UseRendererReturn = useRenderer({
    ...(props as any),
    values,
    defaultClassName: `__sprocket:=[${kebabCase(CHECKBOX_NAME)}]`,
    style: (renderValues: any) => ({
      ...(props.style instanceof Function ? props.style(renderValues) : props.style)
    })
  });

  const onInvalid = useEventCallback((): void => {
    const hidden: HTMLElement | null = hiddenRef.current;
    const root: HTMLElement | null | undefined = hidden?.parentElement;

    if (!hidden || !root) {
      return;
    }

    matchElementRect(
      hidden,
      root.querySelector(`[${CHECKBOX_CONTROL_ATTRIBUTE}]`) ??
        Array.from(root.children).find((child: Element): boolean => child !== hidden) ??
        root
    );
  });

  const dataProps: Record<string, unknown> = Object.fromEntries(
    Object.entries(props).filter(([key]) => key.startsWith('data-'))
  );

  return (
    <Primitive.Label
      ref={ref}
      {...renderProps}
      {...mergeProps(dataProps, labelProps)}
      slot={slot || undefined}
    >
      <VisuallyHidden as="span" ref={hiddenRef}>
        <input
          {...mergeProps(inputProps, { onInvalid })}
          ref={mergeRefs(internalRef, inputRef)}
          style={{ margin: 0, width: '100%', height: '100%' }}
        />
      </VisuallyHidden>

      <CheckboxStateContext.Provider value={values}>
        {renderProps.children}
      </CheckboxStateContext.Provider>
    </Primitive.Label>
  );
}

/**
 * A Checkbox component for Sprocket UI.
 * Lets users select or clear a single option, built on a native checkbox input.
 */
export const Checkbox: ForwardRefExoticComponent<
  Omit<CheckboxProps, 'ref'> & RefAttributes<HTMLLabelElement>
> & {
  Root: ForwardRefExoticComponent<Omit<CheckboxProps, 'ref'> & RefAttributes<HTMLLabelElement>>;
  Indicator: typeof CheckboxIndicator;
} = Object.assign(
  forwardRef<HTMLLabelElement, Omit<CheckboxProps, 'ref'>>(
    (props: Omit<CheckboxProps, 'ref'>, ref: ForwardedRef<HTMLLabelElement>) =>
      CheckboxFn(props as CheckboxProps, ref)
  ),
  {
    Root: forwardRef<HTMLLabelElement, Omit<CheckboxProps, 'ref'>>(
      (props: Omit<CheckboxProps, 'ref'>, ref: ForwardedRef<HTMLLabelElement>) =>
        CheckboxFn(props as CheckboxProps, ref)
    ),
    Indicator: CheckboxIndicator
  }
);

Checkbox.displayName = CHECKBOX_NAME;
