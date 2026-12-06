/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

'use client';

import { mergeProps, mergeDefaults } from '@necto/mergers';
import { useId, useAriaProps, useCollectionNavigation } from '@necto-react/hooks';

import { DEFAULT_TAB_TAG } from '../../constants';

import type { TabsState } from './useTabList.types';
import type { AriaAttributes, Key, RefObject, ElementType } from 'react';
import type { UseTabListOptions, UseTabListReturn } from './useTabList.types';

export function useTabList<T extends ElementType = typeof DEFAULT_TAB_TAG>(
  options: UseTabListOptions<T>,
  ref: RefObject<HTMLElement | null>
): UseTabListReturn<T> {
  const {
    isDisabled,
    elementType,
    orientation,
    disabledValues,
    activationMode,
    onSelectionChange,
    defaultSelectedValue,
    selectedValue: controlledValue
  } = mergeDefaults(options, {
    isDisabled: false,
    orientation: 'horizontal' as const,
    activationMode: 'automatic' as const,
    disabledValues: [] as Iterable<Key>,
    elementType: (options.as ?? DEFAULT_TAB_TAG) as T
  });

  const tabsId: string = useId({});

  const {
    select,
    focusedKey,
    selectedKey,
    getItemProps,
    collectionProps,
    isDisabled: isValueDisabled
  } = useCollectionNavigation({
    ref,
    isDisabled,
    orientation,
    loop: true,
    typeAhead: false,
    selectOnPress: false,
    disallowEmptySelection: true,
    disabledKeys: disabledValues as Iterable<string | number>,
    selectedKey: controlledValue as string | number | undefined,
    defaultSelectedKey: defaultSelectedValue as string | number | undefined,
    selectOnFocus: activationMode === 'automatic',
    onSelectionChange: (key: Key | null): void => {
      if (key != null) {
        onSelectionChange?.(key);
      }
    }
  });

  const tabsState: TabsState = {
    isDisabled,
    orientation,
    id: tabsId,
    activationMode,
    focusedKey,
    isValueDisabled,
    selectedValue: selectedKey,
    setSelectedValue: select,
    getItemProps: (value: Key): Record<string, any> => getItemProps(value as string | number)
  };

  const ariaProps: AriaAttributes = useAriaProps({
    label: options['aria-label'],
    labelledBy: options['aria-labelledby'],
    describedBy: options['aria-describedby']
  });

  return {
    state: tabsState,
    elementType: elementType as T,
    tabListProps: mergeProps(
      {
        role: 'tablist',
        'aria-orientation': orientation
      },
      collectionProps,
      ariaProps
    )
  };
}
