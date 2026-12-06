/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

'use client';

import {
  useId,
  useHover,
  usePress,
  useFocusRing,
  useFocusable,
  useAriaProps
} from '@necto-react/hooks';
import { mergeProps, mergeDefaults } from '@necto/mergers';

import { DEFAULT_TAB_TAG } from '../../constants';

import type { TabsState } from '../useTabList/useTabList.types';
import type { UseTabOptions, UseTabReturn } from './useTab.types';
import type { Key, ElementType, RefObject, AriaAttributes } from 'react';

export function useTab<T extends ElementType = typeof DEFAULT_TAB_TAG>(
  options: UseTabOptions<T>,
  state: TabsState,
  ref: RefObject<any>
): UseTabReturn<T> {
  const {
    value,
    autoFocus,
    elementType,
    preventFocusOnPress,
    isDisabled: isDisabledProp,

    // Callbacks
    onPress,
    onPressStart,
    onPressEnd,
    onPressUp,
    onPressChange
  } = mergeDefaults(options, {
    isDisabled: false,
    elementType: (options.elementType || options.as || DEFAULT_TAB_TAG) as T
  });

  const autoId: string = useId({});
  const resolvedValue: Key = value ?? autoId;

  const isSelected: boolean = resolvedValue === state.selectedValue;
  const isDisabled: boolean = isDisabledProp || state.isValueDisabled(resolvedValue);

  const idKey: string = String(resolvedValue).replace(/\s+/g, '');

  const tabId: string = `${state.id}-tab-${idKey}`;
  const tabPanelId: string = `${state.id}-tabpanel-${idKey}`;

  const { hoverProps, isHovered } = useHover({ isDisabled });
  const { focusableProps } = useFocusable({ isDisabled } as any, ref);
  const { focusProps, isFocused, isFocusVisible } = useFocusRing({ autoFocus });

  const ariaProps: AriaAttributes = useAriaProps({
    isSelected,
    isDisabled
  });

  const itemProps: Record<string, any> = state.getItemProps(resolvedValue);

  const { pressProps, isPressed } = usePress({
    ref,
    isDisabled,
    preventFocusOnPress,
    onPressStart,
    onPressEnd,
    onPressChange,
    onPressUp,
    onPress(e: any): void {
      if (!isDisabled) {
        state.setSelectedValue(resolvedValue);
      }

      onPress?.(e);
    }
  });

  const sprocketState: string[] = [
    isHovered && 'hover',
    isFocused && 'focus',
    isFocusVisible && 'focus-visible',
    isDisabled && 'disabled',
    isPressed && 'pressed',
    isSelected && 'selected'
  ].filter(Boolean) as string[];

  const tabProps: Record<string, any> = mergeProps(
    focusableProps,
    pressProps,
    hoverProps,
    focusProps,
    ariaProps,
    {
      id: tabId,
      role: 'tab',
      'data-value': String(resolvedValue),
      'data-key': itemProps['data-key'],
      'aria-controls': isSelected ? tabPanelId : undefined,
      tabIndex: isDisabled ? undefined : itemProps.tabIndex,
      onFocus: isDisabled ? undefined : itemProps.onFocus,
      'data-hover': isHovered ? 'true' : undefined,
      'data-focus': isFocused ? 'true' : undefined,
      'data-focus-visible': isFocusVisible ? 'true' : undefined,
      'data-disabled': isDisabled ? 'true' : undefined,
      'data-pressed': isPressed ? 'true' : undefined,
      'data-selected': isSelected ? 'true' : undefined,
      'data-sprocket-state': sprocketState.length > 0 ? sprocketState.join(' ') : undefined
    }
  );

  return {
    tabId,
    tabProps,
    tabPanelId,
    isSelected,
    isDisabled,
    isPressed,
    isHovered,
    isFocused,
    resolvedValue,
    isFocusVisible,
    elementType: elementType as T
  };
}
