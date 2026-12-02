/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

// oxlint-disable typescript/no-explicit-any -- Explicit any is okay here.

'use client';

import { defu } from 'defu';
import { assert } from '@necto/assert';
import { ANCHOR } from '@necto/constants';
import { mergeProps } from '@necto/mergers';
import { HTMLElements, filterDOMProps } from '@necto/dom';
import { useHover, usePress, useFocusRing, useFocusable, useAriaProps } from '@necto-react/hooks';

import { DEFAULT_BUTTON_TAG, ALLOWED_EXTERNAL_PROPS } from '../../constants';

import type { ElementType, RefObject, AriaAttributes } from 'react';
import type { UseButtonOptions, UseButtonReturn } from './useButton.types';

/**
 * React hook that provides all necessary props and state for a headless button component.
 *
 * @template T The element type to render as (e.g., 'button', 'a', 'input').
 * @param {UseButtonProps<T>} props - The props for configuring the button's behavior and accessibility.
 * @param {RefObject<HTMLButtonElement>} ref - The ref to the button element.
 * @returns {ButtonHookReturn<T>} An object containing readonly state and props for the button element.
 */
export function useButton<T extends ElementType = typeof DEFAULT_BUTTON_TAG>(
  props: UseButtonOptions<T>,
  ref: RefObject<HTMLButtonElement>
): UseButtonReturn<T> {
  const {
    rel,
    href,
    target,
    autoFocus,
    focusDisabled,
    preventFocusOnPress,
    isDisabled,
    isPending,
    type,
    elementType,

    // Callbacks
    onClick,
    onPress,
    onPressUp,
    onPressEnd,
    onPressStart,
    onPressChange
  } = defu(props, {
    isDisabled: props.disabled ?? false,
    isPending: false,
    type: 'button' as const,
    as: DEFAULT_BUTTON_TAG,
    elementType: props.elementType || props.as || (props.href ? HTMLElements.A : DEFAULT_BUTTON_TAG)
  });

  const isLink: boolean = elementType === HTMLElements.A || typeof elementType !== 'string';

  assert(
    href === undefined || isLink,
    __DEV__
      ? `[sprocket-react.button] SPR0301: "href" was passed to a Button rendered as <${String(elementType)}>, which cannot be a link. Remove "as"/"elementType" or set it to "a".`
      : '[sprocket-react.button] SPR0301: https://sprocketui.com/docs/errors?variant=react#SPR0301'
  );

  let additionalProps: Record<string, unknown>;

  if (elementType === HTMLElements.Button) {
    additionalProps = {
      type,
      disabled: isDisabled
    };
  } else {
    additionalProps = {
      role: 'button',
      href: isLink && !isDisabled ? href : undefined,
      target: isLink ? target : undefined,
      type: elementType === HTMLElements.Input ? type : undefined,
      disabled: elementType === HTMLElements.Input ? isDisabled : undefined,
      'aria-disabled': !isDisabled || elementType === HTMLElements.Input ? undefined : isDisabled,
      rel: isLink ? rel : undefined
    };
  }

  const { hoverProps, isHovered } = useHover({
    ...(props as any),
    isDisabled: isDisabled
  });

  const { focusableProps } = useFocusable(props as any, ref);
  const { focusProps, isFocused, isFocusVisible } = useFocusRing({ autoFocus });

  const { pressProps, isPressed } = usePress({
    ref,
    isDisabled: isDisabled || isPending,
    preventFocusOnPress,
    onPressStart,
    onPressEnd,
    onPressChange,
    onPress,
    onPressUp,
    onClick: onClick as any
  });

  const ariaProps: AriaAttributes = useAriaProps({
    isBusy: isPending || undefined
  });

  if (focusDisabled) {
    focusableProps.tabIndex = isDisabled ? -1 : focusableProps.tabIndex;
  }

  const buttonProps: Record<string, any> = mergeProps(
    focusableProps,
    pressProps,
    hoverProps,
    focusProps,
    filterDOMProps(props, {
      allowLabelableProps: true,
      allowedLabelableProps: new Set([]),
      allowedLinkProps: new Set(ANCHOR.PROPS),
      additionalAllowedProps: new Set(ALLOWED_EXTERNAL_PROPS)
    })
  );

  const states = {
    hover: isHovered,
    focus: isFocused,
    'focus-visible': isFocusVisible,
    disabled: isDisabled,
    pressed: isPressed,
    pending: isPending
  } as const;

  const activeStates: string[] = Object.entries(states)
    .filter(([, on]) => on)
    .map(([key]) => key);

  const dataAttributes: Record<string, string | undefined> = Object.fromEntries(
    Object.entries(states).map(([key, on]) => [`data-${key}`, on ? 'true' : undefined])
  );

  dataAttributes['data-sprocket-state'] =
    activeStates.length > 0 ? activeStates.join(' ') : undefined;

  return {
    isFocused,
    isPressed,
    isHovered,
    isDisabled,
    isPending,
    isFocusVisible,
    elementType: elementType as T,
    buttonProps: mergeProps(buttonProps, additionalProps, ariaProps, dataAttributes)
  } satisfies UseButtonReturn<T>;
}
