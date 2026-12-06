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

import { StepsItemStateContext } from '../../contexts';
import { STEPS_SEPARATOR_NAME, DEFAULT_STEPS_SEPARATOR_TAG } from '../../constants';

import type { UseRendererReturn } from '@necto-react/hooks';
import type { StepsSeparatorProps } from './StepsSeparator.types';
import type { StepsItemRenderProps } from '../StepsItem/StepsItem.types';
import type { ForwardedRef, ReactElement, RefAttributes, ForwardRefExoticComponent } from 'react';

/**
 * @internal
 * Internal render function for the StepsSeparator component.
 */
function StepsSeparatorFn(
  props: StepsSeparatorProps,
  ref: ForwardedRef<HTMLElement>
): ReactElement | null {
  const state: StepsItemRenderProps | null = useContext(StepsItemStateContext);

  assert(
    state,
    __DEV__
      ? '[sprocket-react.progress] SPR0604: Steps.Separator must be used within Steps.Item component.'
      : '[sprocket-react.progress] SPR0604: https://sprocketui.com/docs/errors?variant=react#SPR0604'
  );

  const { as, slot, forceMount, ...domProps } = mergeDefaults(props, {
    forceMount: false,
    as: DEFAULT_STEPS_SEPARATOR_TAG
  });

  const renderProps: UseRendererReturn = useRenderer({
    ...(props as any),
    values: state,
    defaultClassName: `__sprocket:=[${kebabCase(STEPS_SEPARATOR_NAME)}]`,
    style: (values: any) => ({
      ...(props.style instanceof Function ? props.style(values) : props.style)
    })
  });

  if (!forceMount && state.isLast) {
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
      data-sprocket-state={state.status}
      data-orientation={state.orientation}
      data-current={state.isCurrent ? 'true' : undefined}
      data-complete={state.isComplete ? 'true' : undefined}
      data-upcoming={state.isUpcoming ? 'true' : undefined}
    >
      {renderProps.children}
    </Primitive>
  );
}

/**
 * The line that joins a step in Steps to the next one. It is not rendered
 * for the last step.
 */
export const StepsSeparator: ForwardRefExoticComponent<
  Omit<StepsSeparatorProps, 'ref'> & RefAttributes<HTMLElement>
> = forwardRef<HTMLElement, Omit<StepsSeparatorProps, 'ref'>>(
  (props: Omit<StepsSeparatorProps, 'ref'>, ref: ForwardedRef<HTMLElement>) =>
    StepsSeparatorFn(props as StepsSeparatorProps, ref)
);

StepsSeparator.displayName = STEPS_SEPARATOR_NAME;
