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
import { Primitive } from '@necto-react/components';
import { useRenderer, useFlattenedChildren } from '@necto-react/hooks';

import { useSteps } from '../../hooks';
import { StepsItem } from '../StepsItem';
import { StepsTitle } from '../StepsTitle';
import { StepsContent } from '../StepsContent';
import { StepsIndicator } from '../StepsIndicator';
import { StepsSeparator } from '../StepsSeparator';
import { StepsDescription } from '../StepsDescription';
import { STEPS_NAME, DEFAULT_STEPS_TAG } from '../../constants';
import { StepsStateContext, StepsItemIndexContext } from '../../contexts';

import type { UseStepsReturn } from '../../hooks';
import type { StepsProps, StepsRenderProps } from './Steps.types';
import type { UseRendererReturn, FlattenedChild } from '@necto-react/hooks';
import type { ForwardedRef, ReactElement, RefAttributes, ForwardRefExoticComponent } from 'react';

/**
 * @internal
 * Internal render function for the Steps component.
 */
function StepsFn(props: StepsProps, ref: ForwardedRef<HTMLElement>): ReactElement {
  const { as, slot, state, children } = defu(props, {
    as: DEFAULT_STEPS_TAG
  });

  const { items, count } = useFlattenedChildren(children);

  const { next, value, setValue, previous, isComplete, stepsProps, orientation, completedLabel } =
    useSteps({ ...props, count }, state);

  const stepsState: Omit<UseStepsReturn, 'stepsProps'> = useMemo(
    () => ({
      next,
      count,
      value,
      setValue,
      previous,
      isComplete,
      orientation,
      completedLabel
    }),
    [next, count, value, setValue, previous, isComplete, orientation, completedLabel]
  );

  const values: StepsRenderProps = useMemo(
    () => ({
      value,
      count,
      orientation,
      isComplete
    }),
    [value, count, orientation, isComplete]
  );

  const renderProps: UseRendererReturn = useRenderer({
    ...(props as any),
    values,
    defaultClassName: `__sprocket:=[${kebabCase(STEPS_NAME)}]`,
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
      {...mergeProps(dataProps, stepsProps)}
      slot={slot || undefined}
    >
      <StepsStateContext.Provider value={stepsState}>
        {items.map(({ key, index, element }: FlattenedChild): ReactElement => (
          <StepsItemIndexContext.Provider key={key} value={index}>
            {element}
          </StepsItemIndexContext.Provider>
        ))}
      </StepsStateContext.Provider>
    </Primitive>
  );
}

/**
 * A Steps component for Sprocket UI.
 * Shows how far along a sequence of stages someone is, such as the stages of
 * a checkout.
 */
export const Steps: ForwardRefExoticComponent<
  Omit<StepsProps, 'ref'> & RefAttributes<HTMLElement>
> & {
  Root: ForwardRefExoticComponent<Omit<StepsProps, 'ref'> & RefAttributes<HTMLElement>>;
  Item: typeof StepsItem;
  Title: typeof StepsTitle;
  Content: typeof StepsContent;
  Indicator: typeof StepsIndicator;
  Separator: typeof StepsSeparator;
  Description: typeof StepsDescription;
} = Object.assign(
  forwardRef<HTMLElement, Omit<StepsProps, 'ref'>>(
    (props: Omit<StepsProps, 'ref'>, ref: ForwardedRef<HTMLElement>) =>
      StepsFn(props as StepsProps, ref)
  ),
  {
    Root: forwardRef<HTMLElement, Omit<StepsProps, 'ref'>>(
      (props: Omit<StepsProps, 'ref'>, ref: ForwardedRef<HTMLElement>) =>
        StepsFn(props as StepsProps, ref)
    ),
    Item: StepsItem,
    Title: StepsTitle,
    Content: StepsContent,
    Indicator: StepsIndicator,
    Separator: StepsSeparator,
    Description: StepsDescription
  }
);

Steps.displayName = STEPS_NAME;
