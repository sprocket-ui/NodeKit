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
import { STEPS_DESCRIPTION_NAME, DEFAULT_STEPS_DESCRIPTION_TAG } from '../../constants';

import type { StepsDescriptionProps } from './StepsDescription.types';
import type { UseRendererReturn } from '@necto-react/hooks';
import type { StepsItemRenderProps } from '../StepsItem/StepsItem.types';
import type { ForwardedRef, ReactElement, RefAttributes, ForwardRefExoticComponent } from 'react';

/**
 * @internal
 * Internal render function for the StepsDescription component.
 */
function StepsDescriptionFn(
  props: StepsDescriptionProps,
  ref: ForwardedRef<HTMLElement>
): ReactElement {
  const state: StepsItemRenderProps | null = useContext(StepsItemStateContext);

  assert(
    state,
    __DEV__
      ? '[sprocket-react.progress] SPR0604: Steps.Description must be used within Steps.Item component.'
      : '[sprocket-react.progress] SPR0604: https://sprocketui.com/docs/errors?variant=react#SPR0604'
  );

  const { as, slot, ...domProps } = mergeDefaults(props, {
    as: DEFAULT_STEPS_DESCRIPTION_TAG
  });

  const renderProps: UseRendererReturn = useRenderer({
    ...(props as any),
    values: state,
    defaultClassName: `__sprocket:=[${kebabCase(STEPS_DESCRIPTION_NAME)}]`,
    style: (values: any) => ({
      ...(props.style instanceof Function ? props.style(values) : props.style)
    })
  });

  return (
    <Primitive
      ref={ref}
      as={as as any}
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
 * A short explanation shown with the title of a step in Steps.
 */
export const StepsDescription: ForwardRefExoticComponent<
  Omit<StepsDescriptionProps, 'ref'> & RefAttributes<HTMLElement>
> = forwardRef<HTMLElement, Omit<StepsDescriptionProps, 'ref'>>(
  (props: Omit<StepsDescriptionProps, 'ref'>, ref: ForwardedRef<HTMLElement>) =>
    StepsDescriptionFn(props as StepsDescriptionProps, ref)
);

StepsDescription.displayName = STEPS_DESCRIPTION_NAME;
