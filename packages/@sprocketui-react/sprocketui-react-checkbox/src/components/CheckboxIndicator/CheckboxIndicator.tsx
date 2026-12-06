/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

// oxlint-disable typescript/no-explicit-any -- Render values are loosely typed.
// oxlint-disable react-hooks/rules-of-hooks -- Internal Fn pattern, called via forwardRef.

'use client';

import { mergeDefaults } from '@necto/mergers';
import { assert } from '@necto/assert';
import { kebabCase } from '@necto/strings';
import { forwardRef, useContext } from 'react';
import { useRenderer } from '@necto-react/hooks';
import { Primitive } from '@necto-react/components';

import { CheckboxStateContext } from '../../contexts';
import { CHECKBOX_INDICATOR_NAME, DEFAULT_CHECKBOX_INDICATOR_TAG } from '../../constants';

import type { UseRendererReturn } from '@necto-react/hooks';
import type { CheckboxRenderProps } from '../Checkbox/Checkbox.types';
import type { CheckboxIndicatorProps } from './CheckboxIndicator.types';
import type { ForwardedRef, ReactElement, RefAttributes, ForwardRefExoticComponent } from 'react';

/**
 * @internal
 * Internal render function for the CheckboxIndicator component.
 */
function CheckboxIndicatorFn(
  props: CheckboxIndicatorProps,
  ref: ForwardedRef<HTMLElement>
): ReactElement | null {
  const state: CheckboxRenderProps | null = useContext(CheckboxStateContext);

  assert(
    state,
    __DEV__
      ? '[sprocket-react.checkbox] SPR0702: Checkbox.Indicator must be used within a Checkbox.'
      : '[sprocket-react.checkbox] SPR0702: https://sprocketui.com/docs/errors?variant=react#SPR0702'
  );

  const { as, slot, forceMount, ...domProps } = mergeDefaults(props, {
    forceMount: false,
    as: DEFAULT_CHECKBOX_INDICATOR_TAG
  });

  const renderProps: UseRendererReturn = useRenderer({
    ...(props as any),
    values: state,
    defaultClassName: `__sprocket:=[${kebabCase(CHECKBOX_INDICATOR_NAME)}]`,
    style: (values: any) => ({
      ...(props.style instanceof Function ? props.style(values) : props.style)
    })
  });

  if (!forceMount && !state.isSelected && !state.isIndeterminate) {
    return null;
  }

  return (
    <Primitive
      ref={ref}
      as={as as any}
      aria-hidden="true"
      {...(domProps as any)}
      {...renderProps}
      slot={slot || undefined}
      data-selected={state.isSelected ? 'true' : undefined}
      data-disabled={state.isDisabled ? 'true' : undefined}
      data-indeterminate={state.isIndeterminate ? 'true' : undefined}
    >
      {renderProps.children}
    </Primitive>
  );
}

/**
 * The mark inside a Checkbox, such as a tick. It is rendered only while the
 * checkbox is selected or indeterminate.
 */
export const CheckboxIndicator: ForwardRefExoticComponent<
  Omit<CheckboxIndicatorProps, 'ref'> & RefAttributes<HTMLElement>
> = forwardRef<HTMLElement, Omit<CheckboxIndicatorProps, 'ref'>>(
  (props: Omit<CheckboxIndicatorProps, 'ref'>, ref: ForwardedRef<HTMLElement>) =>
    CheckboxIndicatorFn(props as CheckboxIndicatorProps, ref)
);

CheckboxIndicator.displayName = CHECKBOX_INDICATOR_NAME;
