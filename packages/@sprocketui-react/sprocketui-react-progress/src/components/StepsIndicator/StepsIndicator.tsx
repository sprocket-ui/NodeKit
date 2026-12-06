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
import { STEPS_INDICATOR_NAME, DEFAULT_STEPS_INDICATOR_TAG } from '../../constants';

import type { StepsIndicatorProps } from './StepsIndicator.types';
import type { UseRendererReturn } from '@necto-react/hooks';
import type { StepsItemRenderProps } from '../StepsItem/StepsItem.types';
import type { ForwardedRef, ReactElement, RefAttributes, ForwardRefExoticComponent } from 'react';

/**
 * @internal
 * Internal render function for the StepsIndicator component.
 */
function StepsIndicatorFn(
  props: StepsIndicatorProps,
  ref: ForwardedRef<HTMLElement>
): ReactElement {
  const state: StepsItemRenderProps | null = useContext(StepsItemStateContext);

  assert(
    state,
    __DEV__
      ? '[sprocket-react.progress] SPR0604: Steps.Indicator must be used within Steps.Item component.'
      : '[sprocket-react.progress] SPR0604: https://sprocketui.com/docs/errors?variant=react#SPR0604'
  );

  const { as, slot, ...domProps } = mergeDefaults(props, {
    as: DEFAULT_STEPS_INDICATOR_TAG
  });

  const renderProps: UseRendererReturn = useRenderer({
    ...(props as any),
    values: state,
    defaultChildren: state.step,
    defaultClassName: `__sprocket:=[${kebabCase(STEPS_INDICATOR_NAME)}]`,
    style: (values: any) => ({
      ...(props.style instanceof Function ? props.style(values) : props.style)
    })
  });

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
 * The marker of a step in Steps, such as its number or a tick. It shows the
 * number of the step unless it is given children.
 */
export const StepsIndicator: ForwardRefExoticComponent<
  Omit<StepsIndicatorProps, 'ref'> & RefAttributes<HTMLElement>
> = forwardRef<HTMLElement, Omit<StepsIndicatorProps, 'ref'>>(
  (props: Omit<StepsIndicatorProps, 'ref'>, ref: ForwardedRef<HTMLElement>) =>
    StepsIndicatorFn(props as StepsIndicatorProps, ref)
);

StepsIndicator.displayName = STEPS_INDICATOR_NAME;
