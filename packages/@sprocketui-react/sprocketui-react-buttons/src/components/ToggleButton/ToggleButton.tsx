/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

// oxlint-disable typescript/no-explicit-any -- Polymorphic component requires any.
// oxlint-disable react-hooks/rules-of-hooks -- Internal Fn pattern, called via forwardRef.

'use client';

import { forwardRef } from 'react';
import { kebabCase } from '@necto/strings';
import { mergeProps } from '@necto/mergers';
import { Primitive } from '@necto-react/components';
import { useContextProps, useRenderer, useId } from '@necto-react/hooks';

import { useToggleButton } from '../../hooks';
import { TOGGLE_BUTTON_NAME } from '../../constants';
import { ToggleButtonContext } from '../../contexts';

import type { UseRendererReturn } from '@necto-react/hooks';
import type { ToggleButtonProps } from './ToggleButton.types';
import type { ForwardedRef, ReactElement, RefAttributes, ForwardRefExoticComponent } from 'react';

/**
 * @internal
 * Internal render function for the ToggleButton component.
 */
function ToggleButtonFn(
  props: ToggleButtonProps,
  ref: ForwardedRef<HTMLButtonElement>
): ReactElement | null {
  [props, ref] = useContextProps({
    ref,
    props,
    context: ToggleButtonContext as any
  });

  const {
    buttonProps,
    isHovered,
    isPressed,
    isFocused,
    isDisabled,
    isPending,
    isSelected,
    elementType,
    isFocusVisible
  } = useToggleButton(props, ref as any);

  const toggleButtonId: string = useId({
    defaultId: buttonProps.id
  });

  const renderProps: UseRendererReturn = useRenderer({
    ...props,
    values: {
      isHovered,
      isPressed,
      isFocused,
      isFocusVisible,
      isDisabled,
      isPending,
      isSelected
    },
    defaultClassName: `__sprocket:=[${kebabCase(TOGGLE_BUTTON_NAME)}]`,
    style: (values: any) => ({
      ...(props.style instanceof Function ? props.style(values) : props.style)
    })
  });

  return (
    <Primitive
      ref={ref}
      as={elementType}
      {...renderProps}
      {...mergeProps(buttonProps)}
      id={toggleButtonId}
      slot={props.slot || undefined}
    >
      {renderProps.children}
    </Primitive>
  );
}

/**
 * A ToggleButton component for Sprocket UI.
 * Allows users to toggle a selection on or off.
 */
export const ToggleButton: ForwardRefExoticComponent<
  Omit<ToggleButtonProps, 'ref'> & RefAttributes<HTMLButtonElement>
> & {
  Root: ForwardRefExoticComponent<
    Omit<ToggleButtonProps, 'ref'> & RefAttributes<HTMLButtonElement>
  >;
} = Object.assign(
  forwardRef<HTMLButtonElement, Omit<ToggleButtonProps, 'ref'>>(
    (props: Omit<ToggleButtonProps, 'ref'>, ref: ForwardedRef<HTMLButtonElement>) =>
      ToggleButtonFn(props as ToggleButtonProps, ref)
  ),
  {
    Root: forwardRef<HTMLButtonElement, Omit<ToggleButtonProps, 'ref'>>(
      (props: Omit<ToggleButtonProps, 'ref'>, ref: ForwardedRef<HTMLButtonElement>) =>
        ToggleButtonFn(props as ToggleButtonProps, ref)
    )
  }
);

ToggleButton.displayName = TOGGLE_BUTTON_NAME;
