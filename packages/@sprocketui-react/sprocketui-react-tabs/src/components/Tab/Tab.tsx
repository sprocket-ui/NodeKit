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
import { mergeProps } from '@necto/mergers';
import { useContext, forwardRef } from 'react';
import { Primitive } from '@necto-react/components';
import { useContextProps, useRenderer, useId } from '@necto-react/hooks';

import { TAB_NAME } from '../../constants';
import { useTab } from '../../hooks/useTab/useTab';
import { TabContext, TabListStateContext } from '../../contexts';

import type {
  ElementType,
  ForwardedRef,
  ReactElement,
  RefAttributes,
  ForwardRefExoticComponent
} from 'react';
import type { TabProps } from './Tab.types';
import type { TabsState } from '../../types';
import type { UseRendererReturn } from '@necto-react/hooks';

/**
 * @internal
 * Internal render function for the Tab component.
 */
function TabFn(props: TabProps, ref: ForwardedRef<HTMLElement>): ReactElement | null {
  [props, ref] = useContextProps({
    ref,
    props,
    context: TabContext as any
  });

  const state: TabsState | null = useContext(TabListStateContext);
  assert(
    state,
    __DEV__
      ? '[sprocket-react.tabs] SPR0101: Tab must be used within a TabList'
      : '[sprocket-react.tabs] SPR0101: https://sprocketui.com/docs/errors?variant=react#SPR0101'
  );

  const {
    tabProps,
    elementType,
    isHovered,
    isPressed,
    isFocused,
    isDisabled,
    isSelected,
    isFocusVisible
  } = useTab(props, state, ref as any);

  const renderProps: UseRendererReturn = useRenderer({
    ...(props as any),
    values: {
      isHovered,
      isPressed,
      isFocused,
      isFocusVisible,
      isDisabled,
      isSelected
    },
    defaultClassName: `__sprocket:=[${kebabCase(TAB_NAME)}]`,
    style: (values: any) => ({
      ...(props.style instanceof Function ? props.style(values) : props.style)
    })
  });

  return (
    <Primitive
      ref={ref}
      as={elementType}
      {...renderProps}
      {...mergeProps(tabProps)}
      slot={props.slot || undefined}
      id={useId({ defaultId: tabProps.id })}
    >
      {renderProps.children}
    </Primitive>
  );
}

/**
 * A Tab component for Sprocket UI.
 * Must be used within a TabList component.
 */
export const Tab: ForwardRefExoticComponent<
  Omit<TabProps<ElementType>, 'ref'> & RefAttributes<HTMLElement>
> & {
  Root: ForwardRefExoticComponent<Omit<TabProps<ElementType>, 'ref'> & RefAttributes<HTMLElement>>;
} = Object.assign(
  forwardRef<HTMLElement, Omit<TabProps<ElementType>, 'ref'>>(
    (props: Omit<TabProps<ElementType>, 'ref'>, ref: ForwardedRef<HTMLElement>) =>
      TabFn(props as TabProps, ref)
  ),
  {
    Root: forwardRef<HTMLElement, Omit<TabProps<ElementType>, 'ref'>>(
      (props: Omit<TabProps<ElementType>, 'ref'>, ref: ForwardedRef<HTMLElement>) =>
        TabFn(props as TabProps, ref)
    )
  }
);

Tab.displayName = TAB_NAME;
