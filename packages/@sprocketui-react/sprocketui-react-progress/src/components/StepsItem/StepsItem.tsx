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
import { assert } from '@necto/assert';
import { HTMLElements } from '@necto/dom';
import { kebabCase } from '@necto/strings';
import { mergeProps } from '@necto/mergers';
import { useRenderer } from '@necto-react/hooks';
import { useMemo, forwardRef, useContext, Fragment } from 'react';
import { Primitive, VisuallyHidden } from '@necto-react/components';

import { useStepsItem } from '../../hooks';
import { STEPS_ITEM_NAME, DEFAULT_STEPS_ITEM_TAG } from '../../constants';
import { StepsStateContext, StepsItemIndexContext, StepsItemStateContext } from '../../contexts';

import type { UseStepsReturn } from '../../hooks';
import type { UseRendererReturn } from '@necto-react/hooks';
import type { StepsItemProps, StepsItemRenderProps } from './StepsItem.types';
import type { ForwardedRef, ReactElement, RefAttributes, ForwardRefExoticComponent } from 'react';

/**
 * @internal
 * Internal render function for the StepsItem component.
 */
function StepsItemFn(props: StepsItemProps, ref: ForwardedRef<HTMLElement>): ReactElement {
  const position: number | null = useContext(StepsItemIndexContext);
  const state: Omit<UseStepsReturn, 'stepsProps'> | null = useContext(StepsStateContext);

  assert(
    state && position !== null,
    __DEV__
      ? '[sprocket-react.progress] SPR0603: Steps.Item must be used within Steps component.'
      : '[sprocket-react.progress] SPR0603: https://sprocketui.com/docs/errors?variant=react#SPR0603'
  );

  const { id, as, slot, ...domProps } = defu(props, {
    as: DEFAULT_STEPS_ITEM_TAG
  });

  const { index, status, isLast, isFirst, isCurrent, itemProps, isComplete, isUpcoming } =
    useStepsItem(
      {
        id,
        index: position
      },
      state
    );

  const values: StepsItemRenderProps = useMemo(
    () => ({
      index,
      status,
      isLast,
      isFirst,
      isCurrent,
      isComplete,
      isUpcoming,
      step: index + 1,
      orientation: state.orientation
    }),
    [index, status, isLast, isFirst, isCurrent, isComplete, isUpcoming, state.orientation]
  );

  const renderProps: UseRendererReturn = useRenderer({
    ...(props as any),
    values,
    defaultClassName: `__sprocket:=[${kebabCase(STEPS_ITEM_NAME)}]`,
    style: (renderValues: any) => ({
      ...(props.style instanceof Function ? props.style(renderValues) : props.style)
    })
  });

  return (
    <Primitive
      ref={ref}
      as={as as any}
      {...mergeProps(domProps as any, itemProps)}
      {...renderProps}
      slot={slot || undefined}
    >
      <StepsItemStateContext.Provider value={values}>
        {renderProps.children}
      </StepsItemStateContext.Provider>

      {isComplete && state.completedLabel && (
        <Fragment>
          {' '}
          <VisuallyHidden as={HTMLElements.Span}>{state.completedLabel}</VisuallyHidden>
        </Fragment>
      )}
    </Primitive>
  );
}

/**
 * One step in Steps. It works out from its position whether it is complete,
 * current or upcoming.
 */
export const StepsItem: ForwardRefExoticComponent<
  Omit<StepsItemProps, 'ref'> & RefAttributes<HTMLElement>
> = forwardRef<HTMLElement, Omit<StepsItemProps, 'ref'>>(
  (props: Omit<StepsItemProps, 'ref'>, ref: ForwardedRef<HTMLElement>) =>
    StepsItemFn(props as StepsItemProps, ref)
);

StepsItem.displayName = STEPS_ITEM_NAME;
