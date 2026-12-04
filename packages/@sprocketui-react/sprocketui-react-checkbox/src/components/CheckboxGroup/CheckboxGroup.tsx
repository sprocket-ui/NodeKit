/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

// oxlint-disable typescript/no-explicit-any -- Polymorphic component requires any.
// oxlint-disable react-hooks/rules-of-hooks -- Internal Fn pattern, called via forwardRef.

'use client';

import { defu } from 'defu';
import { kebabCase } from '@necto/strings';
import { mergeProps } from '@necto/mergers';
import { useMemo, forwardRef } from 'react';
import { useRenderer } from '@necto-react/hooks';
import { Primitive } from '@necto-react/components';

import { useCheckboxGroup } from '../../hooks';
import { CheckboxGroupContext } from '../../contexts';
import { CHECKBOX_GROUP_NAME, DEFAULT_CHECKBOX_GROUP_TAG } from '../../constants';

import type { CheckboxGroupState } from '../../hooks';
import type { UseRendererReturn } from '@necto-react/hooks';
import type { CheckboxGroupProps, CheckboxGroupRenderProps } from './CheckboxGroup.types';
import type { ForwardedRef, ReactElement, RefAttributes, ForwardRefExoticComponent } from 'react';

/**
 * @internal
 * Internal render function for the CheckboxGroup component.
 */
function CheckboxGroupFn(props: CheckboxGroupProps, ref: ForwardedRef<HTMLElement>): ReactElement {
  const { as, slot, state } = defu(props, {
    as: DEFAULT_CHECKBOX_GROUP_TAG
  });

  const {
    name,
    form,
    value,
    isSelected,
    setValue,
    addValue,
    removeValue,
    toggleValue,
    isInvalid,
    isDisabled,
    isReadOnly,
    isRequired,
    checkboxGroupProps
  } = useCheckboxGroup(props, state);

  const groupState: CheckboxGroupState = useMemo(
    () => ({
      value,
      name,
      form,
      isSelected,
      setValue,
      addValue,
      removeValue,
      toggleValue,
      isInvalid,
      isDisabled,
      isReadOnly,
      isRequired
    }),
    [
      value,
      name,
      form,
      isSelected,
      setValue,
      addValue,
      removeValue,
      toggleValue,
      isInvalid,
      isDisabled,
      isReadOnly,
      isRequired
    ]
  );

  const values: CheckboxGroupRenderProps = useMemo(
    () => ({
      value,
      isDisabled,
      isReadOnly,
      isInvalid,
      isRequired
    }),
    [value, isDisabled, isReadOnly, isInvalid, isRequired]
  );

  const renderProps: UseRendererReturn = useRenderer({
    ...(props as any),
    values,
    defaultClassName: `__sprocket:=[${kebabCase(CHECKBOX_GROUP_NAME)}]`,
    style: (renderValues: any) => ({
      ...(props.style instanceof Function ? props.style(renderValues) : props.style)
    })
  });

  const dataProps: Record<string, unknown> = Object.fromEntries(
    Object.entries(props).filter(([key]) => key.startsWith('data-'))
  );

  return (
    <Primitive
      ref={ref}
      as={as as any}
      {...renderProps}
      {...mergeProps(dataProps, checkboxGroupProps)}
      slot={slot || undefined}
    >
      <CheckboxGroupContext.Provider value={groupState}>
        {renderProps.children}
      </CheckboxGroupContext.Provider>
    </Primitive>
  );
}

/**
 * A CheckboxGroup component for Sprocket UI.
 * Lets users select any number of options from a set of checkboxes that share
 * one list of selected values.
 */
export const CheckboxGroup: ForwardRefExoticComponent<
  Omit<CheckboxGroupProps, 'ref'> & RefAttributes<HTMLElement>
> & {
  Root: ForwardRefExoticComponent<Omit<CheckboxGroupProps, 'ref'> & RefAttributes<HTMLElement>>;
} = Object.assign(
  forwardRef<HTMLElement, Omit<CheckboxGroupProps, 'ref'>>(
    (props: Omit<CheckboxGroupProps, 'ref'>, ref: ForwardedRef<HTMLElement>) =>
      CheckboxGroupFn(props as CheckboxGroupProps, ref)
  ),
  {
    Root: forwardRef<HTMLElement, Omit<CheckboxGroupProps, 'ref'>>(
      (props: Omit<CheckboxGroupProps, 'ref'>, ref: ForwardedRef<HTMLElement>) =>
        CheckboxGroupFn(props as CheckboxGroupProps, ref)
    )
  }
);

CheckboxGroup.displayName = CHECKBOX_GROUP_NAME;
