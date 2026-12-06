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

import { TAB_PANELS_NAME, DEFAULT_TAB_TAG } from '../../constants';
import { TabListStateContext, TabPanelsContext } from '../../contexts';

import type {
  ElementType,
  ForwardedRef,
  ReactElement,
  RefAttributes,
  ForwardRefExoticComponent
} from 'react';
import type { TabsState } from '../../hooks';
import type { TabPanelsProps } from './TabPanels.types';
import type { UseRendererReturn } from '@necto-react/hooks';

/**
 * @internal
 * Internal render function for the TabPanels component.
 */
function TabPanelsFn(props: TabPanelsProps, ref: ForwardedRef<HTMLElement>): ReactElement | null {
  [props, ref] = useContextProps({
    props,
    ref,
    context: TabPanelsContext as any
  });

  const { slot, elementType, ...domProps } = mergeDefaults(props, {
    elementType: (props.as ?? DEFAULT_TAB_TAG) as typeof props.elementType
  });

  const state: TabsState | null = useContext(TabListStateContext);

  assert(
    state,
    __DEV__
      ? '[sprocket-react.tabs] SPR0103: TabPanels must be used within a Tabs component'
      : '[sprocket-react.tabs] SPR0103: https://sprocketui.com/docs/errors?variant=react#SPR0103'
  );

  const renderProps: UseRendererReturn = useRenderer({
    ...props,
    values: {},
    defaultClassName: `__sprocket:=[${kebabCase(TAB_PANELS_NAME)}]`,
    style: (values: any) => ({
      ...(props.style instanceof Function ? props.style(values) : props.style)
    })
  });

  return (
    <Primitive
      ref={ref}
      {...(domProps as any)}
      {...renderProps}
      as={elementType}
      slot={slot || undefined}
    >
      {renderProps.children}
    </Primitive>
  );
}

/**
 * A TabPanels component for Sprocket UI.
 * Container for TabPanel components.
 */
export const TabPanels: ForwardRefExoticComponent<
  Omit<TabPanelsProps<ElementType>, 'ref'> & RefAttributes<HTMLElement>
> & {
  Root: ForwardRefExoticComponent<
    Omit<TabPanelsProps<ElementType>, 'ref'> & RefAttributes<HTMLElement>
  >;
} = Object.assign(
  forwardRef<HTMLElement, Omit<TabPanelsProps<ElementType>, 'ref'>>(
    (props: Omit<TabPanelsProps<ElementType>, 'ref'>, ref: ForwardedRef<HTMLElement>) =>
      TabPanelsFn(props as TabPanelsProps, ref)
  ),
  {
    Root: forwardRef<HTMLElement, Omit<TabPanelsProps<ElementType>, 'ref'>>(
      (props: Omit<TabPanelsProps<ElementType>, 'ref'>, ref: ForwardedRef<HTMLElement>) =>
        TabPanelsFn(props as TabPanelsProps, ref)
    )
  }
);

TabPanels.displayName = TAB_PANELS_NAME;
