/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

// oxlint-disable typescript/no-explicit-any -- Polymorphic component requires any.

/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

'use client';

import { assert } from '@necto/assert';
import { kebabCase } from '@necto/strings';
import { Primitive } from '@necto-react/components';
import { useContext, forwardRef, cloneElement, isValidElement } from 'react';
import { useRenderer, useEventCallback } from '@necto-react/hooks';
import { mergeProps, mergeDefaults } from '@necto/mergers';

import { PopoverContext } from '../../contexts';
import { POPOVER_CLOSE_NAME } from '../../constants';

import type {
  MouseEvent,
  ElementType,
  ForwardedRef,
  ReactElement,
  RefAttributes,
  ForwardRefExoticComponent
} from 'react';
import type { PopoverContextValue } from '../../contexts';
import type { UseRendererReturn } from '@necto-react/hooks';
import type { PopoverCloseProps } from './PopoverClose.types';

/**
 * @internal
 * Internal render function for the PopoverClose component.
 */
function PopoverCloseFn(
  props: PopoverCloseProps,
  ref: ForwardedRef<HTMLElement>
): ReactElement | null {
  const context: PopoverContextValue | null = useContext(PopoverContext);

  assert(
    context,
    __DEV__
      ? '[sprocket-react.popover] SPR0404: Popover.Close must be used within a Popover component.'
      : '[sprocket-react.popover] SPR0404: https://sprocketui.com/docs/errors?variant=react#SPR0404'
  );

  const { slot, asChild, isDisabled, elementType, ...restProps } = mergeDefaults(props, {
    asChild: false,
    isDisabled: false,
    elementType: (props.as ?? 'button') as typeof props.elementType
  });

  const { onClick } = restProps as { onClick?: (event: MouseEvent) => void };

  // A click handler, not press events, so the button can be a component with
  // press handling of its own, such as a Sprocket Button.
  const onCloseClick = useEventCallback((event: MouseEvent): void => {
    onClick?.(event);

    if (!isDisabled) {
      context.close();
    }
  });

  const isNativeButton: boolean = elementType === 'button';

  const renderProps: UseRendererReturn = useRenderer({
    ...(restProps as any),
    values: {},
    defaultClassName: `__sprocket:=[${kebabCase(POPOVER_CLOSE_NAME)}]`
  });

  const domProps: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(restProps)) {
    if (key.startsWith('data-') || key.startsWith('aria-') || key === 'title' || key === 'id') {
      domProps[key] = value;
    }
  }

  if (asChild) {
    const child = restProps.children as ReactElement<Record<string, unknown>>;

    assert(
      isValidElement(child),
      __DEV__
        ? '[sprocket-react.popover] SPR0405: Popover.Close with asChild requires a single React element as its child.'
        : '[sprocket-react.popover] SPR0405: https://sprocketui.com/docs/errors?variant=react#SPR0405'
    );

    return cloneElement(child, mergeProps(child.props, { ref, onClick: onCloseClick }));
  }

  return (
    <Primitive
      as={elementType}
      {...domProps}
      {...renderProps}
      ref={ref}
      onClick={onCloseClick}
      type={isNativeButton ? 'button' : undefined}
      disabled={isNativeButton && isDisabled ? true : undefined}
      {...(typeof elementType === 'string' ? {} : { isDisabled })}
      data-disabled={isDisabled ? 'true' : undefined}
      slot={slot || undefined}
    >
      {renderProps.children}
    </Primitive>
  );
}

/**
 * A PopoverClose component for Sprocket UI.
 * A button inside Popover.Content that closes the popover.
 */
export const PopoverClose: ForwardRefExoticComponent<
  Omit<PopoverCloseProps<ElementType>, 'ref'> & RefAttributes<HTMLElement>
> & {
  Root: ForwardRefExoticComponent<
    Omit<PopoverCloseProps<ElementType>, 'ref'> & RefAttributes<HTMLElement>
  >;
} = Object.assign(
  forwardRef<HTMLElement, Omit<PopoverCloseProps<ElementType>, 'ref'>>(
    (props: Omit<PopoverCloseProps<ElementType>, 'ref'>, ref: ForwardedRef<HTMLElement>) =>
      PopoverCloseFn(props as PopoverCloseProps, ref)
  ),
  {
    Root: forwardRef<HTMLElement, Omit<PopoverCloseProps<ElementType>, 'ref'>>(
      (props: Omit<PopoverCloseProps<ElementType>, 'ref'>, ref: ForwardedRef<HTMLElement>) =>
        PopoverCloseFn(props as PopoverCloseProps, ref)
    )
  }
);

PopoverClose.displayName = POPOVER_CLOSE_NAME;
