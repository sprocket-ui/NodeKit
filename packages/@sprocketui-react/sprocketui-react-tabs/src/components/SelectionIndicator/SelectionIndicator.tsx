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
import { mergeDefaults } from '@necto/mergers';
import { useContext, forwardRef } from 'react';
import { Primitive } from '@necto-react/components';
import { useContextProps, useRenderer } from '@necto-react/hooks';

import { useSelectionIndicator } from '../../hooks';
import { SELECTION_INDICATOR_NAME, DEFAULT_TAB_TAG } from '../../constants';
import { SelectionIndicatorContext, TabListStateContext, TabListRefContext } from '../../contexts';

import type {
  RefObject,
  ElementType,
  ForwardedRef,
  ReactElement,
  RefAttributes,
  ForwardRefExoticComponent
} from 'react';
import type { UseRendererReturn } from '@necto-react/hooks';
import type { TabsState } from '../../hooks';
import type { SelectionIndicatorProps } from './SelectionIndicator.types';

/**
 * @internal
 * Internal render function for the SelectionIndicator component.
 */
function SelectionIndicatorFn(
  props: SelectionIndicatorProps,
  ref: ForwardedRef<HTMLElement>
): ReactElement | null {
  [props, ref] = useContextProps({
    ref,
    props,
    context: SelectionIndicatorContext as any
  });

  const state: TabsState | null = useContext(TabListStateContext);

  assert(
    state,
    __DEV__
      ? '[sprocket-react.tabs] SPR0104: SelectionIndicator must be used within a TabList'
      : '[sprocket-react.tabs] SPR0104: https://sprocketui.com/docs/errors?variant=react#SPR0104'
  );

  const tabListRef: RefObject<HTMLElement | null> | null = useContext(TabListRefContext);

  assert(
    tabListRef,
    __DEV__
      ? '[sprocket-react.tabs] SPR0105: SelectionIndicator must be used within a TabList'
      : '[sprocket-react.tabs] SPR0105: https://sprocketui.com/docs/errors?variant=react#SPR0105'
  );

  const { slot, elementType, ...domProps } = mergeDefaults(props, {
    elementType: (props.as ?? DEFAULT_TAB_TAG) as typeof props.elementType
  });

  const { metrics, isSelected, indicatorStyle, selectionIndicatorProps } = useSelectionIndicator({
    state,
    tabListRef
  });

  const renderProps: UseRendererReturn = useRenderer({
    ...props,
    values: {
      isSelected,
      selectedRect: metrics
    },
    defaultClassName: `__sprocket:=[${kebabCase(SELECTION_INDICATOR_NAME)}]`,
    style: (values: any) => ({
      ...(props.style instanceof Function ? props.style(values) : props.style),
      ...indicatorStyle
    })
  });

  return (
    <Primitive
      ref={ref}
      aria-hidden="true"
      {...(domProps as any)}
      {...renderProps}
      {...selectionIndicatorProps}
      as={elementType}
      slot={slot || undefined}
    >
      {renderProps.children}
    </Primitive>
  );
}

/**
 * A SelectionIndicator component for Sprocket UI.
 * Visual indicator for the currently selected tab.
 * Must be used within a TabList component.
 */
export const SelectionIndicator: ForwardRefExoticComponent<
  Omit<SelectionIndicatorProps<ElementType>, 'ref'> & RefAttributes<HTMLElement>
> & {
  Root: ForwardRefExoticComponent<
    Omit<SelectionIndicatorProps<ElementType>, 'ref'> & RefAttributes<HTMLElement>
  >;
} = Object.assign(
  forwardRef<HTMLElement, Omit<SelectionIndicatorProps<ElementType>, 'ref'>>(
    (props: Omit<SelectionIndicatorProps<ElementType>, 'ref'>, ref: ForwardedRef<HTMLElement>) =>
      SelectionIndicatorFn(props as SelectionIndicatorProps, ref)
  ),
  {
    Root: forwardRef<HTMLElement, Omit<SelectionIndicatorProps<ElementType>, 'ref'>>(
      (props: Omit<SelectionIndicatorProps<ElementType>, 'ref'>, ref: ForwardedRef<HTMLElement>) =>
        SelectionIndicatorFn(props as SelectionIndicatorProps, ref)
    )
  }
);

SelectionIndicator.displayName = SELECTION_INDICATOR_NAME;
