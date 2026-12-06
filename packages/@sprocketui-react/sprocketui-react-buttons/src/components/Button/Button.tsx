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

import { useButton } from '../../hooks';
import { BUTTON_NAME } from '../../constants';
import { ButtonContext } from '../../contexts';

import type { ButtonProps } from './Button.types';
import type { UseRendererReturn } from '@necto-react/hooks';
import type { ForwardedRef, ReactElement, RefAttributes, ForwardRefExoticComponent } from 'react';

/**
 * @internal
 * Internal render function for the Button component. Handles context, state, and prop merging for the button element.
 * Not intended for public use; use the exported Button component instead.
 *
 * @param {ButtonProps} props - The props for the Button component.
 * @param {ForwardedRef<HTMLButtonElement>} ref - The forwarded ref for the button element.
 * @returns {ReactElement | null} The rendered button element or null.
 */
function ButtonFn(props: ButtonProps, ref: ForwardedRef<HTMLButtonElement>): ReactElement | null {
  [props, ref] = useContextProps({
    ref,
    props,
    context: ButtonContext as any
  });

  const {
    buttonProps,
    isHovered,
    isPressed,
    isFocused,
    isDisabled,
    isPending,
    elementType,
    isFocusVisible
  } = useButton(props, ref as any);

  const buttonId: string = useId({
    defaultId: buttonProps.id
  });

  const renderProps: UseRendererReturn = useRenderer({
    ...props,
    values: {
      isHovered,
      isPressed,
      isFocused,
      isPending,
      isDisabled,
      isFocusVisible
    },
    defaultClassName: `__sprocket:=[${kebabCase(BUTTON_NAME)}]`,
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
      slot={props.slot || undefined}
      id={buttonId}
    >
      {renderProps.children}
    </Primitive>
  );
}

/**
 * The public Button component for Sprocket UI.
 *
 * @param {ButtonProps} props - The props for the Button component.
 * @param {ForwardedRef<HTMLButtonElement>} ref - The forwarded ref for the button element.
 * @returns {ReactElement | null} The rendered button element or null.
 */
export const Button: ForwardRefExoticComponent<
  Omit<ButtonProps, 'ref'> & RefAttributes<HTMLButtonElement>
> & {
  Root: ForwardRefExoticComponent<Omit<ButtonProps, 'ref'> & RefAttributes<HTMLButtonElement>>;
} = Object.assign(
  forwardRef<HTMLButtonElement, Omit<ButtonProps, 'ref'>>(
    (props: Omit<ButtonProps, 'ref'>, ref: ForwardedRef<HTMLButtonElement>) =>
      ButtonFn(props as ButtonProps, ref)
  ),
  {
    Root: forwardRef<HTMLButtonElement, Omit<ButtonProps, 'ref'>>(
      (props: Omit<ButtonProps, 'ref'>, ref: ForwardedRef<HTMLButtonElement>) =>
        ButtonFn(props as ButtonProps, ref)
    )
  }
);

Button.displayName = BUTTON_NAME;
