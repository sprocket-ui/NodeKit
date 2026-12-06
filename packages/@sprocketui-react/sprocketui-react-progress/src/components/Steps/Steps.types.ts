/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import type { ElementType, ReactNode } from 'react';
import type { RenderProps } from '@necto-react/types';
import type { StepsOrientation } from '@sprocketui-types/progress';
import type { StepsStateInput, UseStepsOptions } from '../../hooks/useSteps/useSteps.types';

/**
 * The state passed to the render functions of a list of steps.
 */
export interface StepsRenderProps {
  /** The index of the current step, counted from 0. */
  value: number;

  /** The number of steps. */
  count: number;

  /** The direction the steps are laid out in. */
  orientation: StepsOrientation;

  /** Whether every step is complete. */
  isComplete: boolean;
}

/**
 * Props for the Steps component.
 */
export interface StepsProps
  extends Omit<RenderProps<StepsRenderProps>, 'children'>, Omit<UseStepsOptions, 'count'> {
  /**
   * The steps. Each direct child is one step; arrays and fragments are
   * flattened first.
   */
  children?: ReactNode;

  /** The element to render. @default "ol" */
  as?: ElementType;

  /** State to use in place of the component's own. */
  state?: StepsStateInput;

  // Slot values for React rendering.
  slot?: string | null;
}
