/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

// oxlint-disable typescript/no-explicit-any -- Merged props are loosely typed.

'use client';

import { defu } from 'defu';
import { clamp } from '@necto/math';
import { assert } from '@necto/assert';
import { mergeProps } from '@necto/mergers';
import { useLocalState } from '@necto-react/state';
import { useAriaProps, useLatestRef, useEventCallback } from '@necto-react/hooks';

import {
  DEFAULT_STEPS_VALUE,
  DEFAULT_STEPS_ORIENTATION,
  DEFAULT_STEPS_COMPLETED_LABEL
} from '../../constants';

import type { RefObject, AriaAttributes } from 'react';
import type { LocalStateResult } from '@necto-react/state';
import type { UseStepsReturn, UseStepsOptions, StepsStateInput } from './useSteps.types';

/**
 * React hook that provides the props and state for a list of steps, such as
 * the stages of a checkout.
 *
 * @param {UseStepsOptions} props - The props for configuring the current step and its behavior.
 * @param {StepsStateInput} [state] - State to use in place of the hook's own.
 *   Only `value` and `set` are read, so any necto state or a plain `{ value, set }` works.
 * @returns {UseStepsReturn} Props for the list element, and the current step.
 */
export function useSteps(props: UseStepsOptions, state?: StepsStateInput): UseStepsReturn {
  const {
    id,
    count,
    orientation,
    defaultValue,
    completedLabel,
    value: controlledValue,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    'aria-describedby': ariaDescribedBy,

    // Callbacks
    onChange
  } = defu(props, {
    defaultValue: DEFAULT_STEPS_VALUE,
    completedLabel: DEFAULT_STEPS_COMPLETED_LABEL,
    orientation: DEFAULT_STEPS_ORIENTATION
  });

  const isControlled: boolean = controlledValue !== undefined;

  const controlledState: LocalStateResult<boolean> = useLocalState(isControlled);
  const valueState: LocalStateResult<number> = useLocalState<number>(defaultValue);

  assert(
    !!state || controlledState.value === isControlled,
    __DEV__
      ? '[sprocket-react.progress] SPR0602: Steps changed from ' +
          `${controlledState.value ? 'controlled' : 'uncontrolled'} to ` +
          `${isControlled ? 'controlled' : 'uncontrolled'}. ` +
          'Use either "value" or "defaultValue" for the lifetime of the component.'
      : '[sprocket-react.progress] SPR0602: https://sprocketui.com/docs/errors?variant=react#SPR0602'
  );

  const lastStep: number = count ?? Number.POSITIVE_INFINITY;

  const value: number = clamp(
    state ? state.value : isControlled ? (controlledValue as number) : valueState.value,
    0,
    lastStep
  );

  const latestValue: RefObject<number> = useLatestRef<number>(value);

  const setValue = useEventCallback((next: number): void => {
    const step: number = clamp(Math.trunc(next), 0, lastStep);

    if (step === latestValue.current) {
      return;
    }

    latestValue.current = step;

    if (state) {
      state.set(step);
    } else if (!isControlled) {
      valueState.set(step);
    }

    onChange?.(step);
  });

  const next = useEventCallback((): void => setValue(latestValue.current + 1));
  const previous = useEventCallback((): void => setValue(latestValue.current - 1));

  const isComplete: boolean = count !== undefined && count > 0 && value >= count;

  const ariaProps: AriaAttributes = useAriaProps({
    label: ariaLabel,
    labelledBy: ariaLabelledBy,
    describedBy: ariaDescribedBy
  });

  const stepsProps: Record<string, any> = mergeProps(ariaProps, {
    id,
    'data-orientation': orientation,
    'data-complete': isComplete ? 'true' : undefined,
    'data-sprocket-state': isComplete ? 'complete' : undefined
  });

  return {
    next,
    count,
    value,
    setValue,
    previous,
    isComplete,
    stepsProps,
    orientation,
    completedLabel
  } satisfies UseStepsReturn;
}
