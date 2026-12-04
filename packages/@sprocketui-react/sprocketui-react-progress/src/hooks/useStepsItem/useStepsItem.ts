/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

'use client';

import { defu } from 'defu';
import { StepsStatusValues } from '@sprocketui-types/progress';

import type {
  UseStepsItemReturn,
  StepsItemStateInput,
  UseStepsItemOptions
} from './useStepsItem.types';
import type { StepsStatus } from '@sprocketui-types/progress';

/**
 * React hook that provides the props and state for one step in a list of steps.
 *
 * @param {UseStepsItemOptions} props - The step's position in the list.
 * @param {StepsItemStateInput} state - The state of the list, as returned by `useSteps`.
 * @returns {UseStepsItemReturn} Props for the step's element, and where it stands.
 */
export function useStepsItem(
  props: UseStepsItemOptions,
  state: StepsItemStateInput
): UseStepsItemReturn {
  const { id, index } = defu(props, {});

  const isCurrent: boolean = index === state.value;
  const isComplete: boolean = index < state.value;
  const isUpcoming: boolean = index > state.value;

  const isFirst: boolean = index === 0;
  const isLast: boolean = state.count !== undefined && index === state.count - 1;

  const status: StepsStatus = isComplete
    ? StepsStatusValues.Complete
    : isCurrent
      ? StepsStatusValues.Current
      : StepsStatusValues.Upcoming;

  const itemProps: Record<string, unknown> = {
    id,
    'aria-current': isCurrent ? 'step' : undefined,
    'data-index': index,
    'data-last': isLast ? 'true' : undefined,
    'data-first': isFirst ? 'true' : undefined,
    'data-current': isCurrent ? 'true' : undefined,
    'data-complete': isComplete ? 'true' : undefined,
    'data-upcoming': isUpcoming ? 'true' : undefined,
    'data-orientation': state.orientation,
    'data-sprocket-state': status
  };

  return {
    index,
    status,
    isLast,
    isFirst,
    isCurrent,
    itemProps,
    isComplete,
    isUpcoming
  } satisfies UseStepsItemReturn;
}
