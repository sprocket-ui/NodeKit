/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import type { HTMLAttributes } from 'react';
import type { StateResult } from '@necto-react/state';
import type { AriaLabelingProps } from '@necto-react/types';
import type { StepsOptions, StepsOrientation } from '@sprocketui-types/progress';

export interface UseStepsOptions extends StepsOptions, AriaLabelingProps {
  /**
   * The number of steps. The current step is kept between 0 and this number.
   * The Steps component counts its items and passes this itself.
   */
  count?: number;

  /**
   * What screen readers are told about a step that is complete. Pass a
   * translation, or an empty string to say nothing.
   * @default "Completed"
   */
  completedLabel?: string;

  /** Called with the index of the current step when it changes. */
  onChange?: (value: number) => void;
}

export type UseStepsReturn = Readonly<{
  /** Props for the element that lists the steps. */
  stepsProps: HTMLAttributes<HTMLElement> & Record<string, unknown>;

  /** The index of the current step, counted from 0. */
  value: number;

  /** The number of steps, when it is known. */
  count: number | undefined;

  /** The direction the steps are laid out in. */
  orientation: StepsOrientation;

  /** Whether every step is complete. */
  isComplete: boolean;

  /** What screen readers are told about a step that is complete. */
  completedLabel: string;

  /** Makes the step with this index the current one. */
  setValue: (value: number) => void;

  /** Moves to the next step. */
  next: () => void;

  /** Moves back to the previous step. */
  previous: () => void;
}>;

/** A state a list of steps can be driven by in place of managing its own. */
export type StepsStateInput = Pick<StateResult<number>, 'value' | 'set'>;
