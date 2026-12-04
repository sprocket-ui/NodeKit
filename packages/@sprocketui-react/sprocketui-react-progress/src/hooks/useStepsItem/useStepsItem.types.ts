/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import type { HTMLAttributes } from 'react';
import type { StepsStatus } from '@sprocketui-types/progress';

import type { UseStepsReturn } from '../useSteps/useSteps.types';

export interface UseStepsItemOptions {
  /** The id of the step's element. */
  id?: string;

  /** The position of the step in the list, counted from 0. */
  index: number;
}

/** The parts of the list's state a step needs to work out its own. */
export type StepsItemStateInput = Pick<UseStepsReturn, 'value' | 'count' | 'orientation'>;

export type UseStepsItemReturn = Readonly<{
  /** Props for the step's element. */
  itemProps: HTMLAttributes<HTMLElement> & Record<string, unknown>;

  /** The position of the step in the list, counted from 0. */
  index: number;

  /** Whether the step is complete, current or upcoming. */
  status: StepsStatus;

  isComplete: boolean;
  isCurrent: boolean;
  isUpcoming: boolean;

  /** Whether the step is the first in the list. */
  isFirst: boolean;

  /** Whether the step is the last in the list. False while the number of steps is unknown. */
  isLast: boolean;
}>;
