/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import type { ReactNode, ElementType, HTMLAttributes } from 'react';
import type { RenderProps } from '@necto-react/types';
import type { StepsStatus, StepsOrientation } from '@sprocketui-types/progress';

/**
 * The state passed to the render functions of a step and of its parts.
 */
export interface StepsItemRenderProps {
  /** The position of the step in the list, counted from 0. */
  index: number;

  /** The number of the step, counted from 1. */
  step: number;

  /** Whether the step is complete, current or upcoming. */
  status: StepsStatus;

  /** Whether the step comes before the current one. */
  isComplete: boolean;

  /** Whether the step is the current one. */
  isCurrent: boolean;

  /** Whether the step comes after the current one. */
  isUpcoming: boolean;

  /** Whether the step is the first in the list. */
  isFirst: boolean;

  /** Whether the step is the last in the list. */
  isLast: boolean;

  /** The direction the steps are laid out in. */
  orientation: StepsOrientation;
}

/**
 * Props for the StepsItem component.
 */
export interface StepsItemProps
  extends
    Omit<RenderProps<StepsItemRenderProps>, 'children'>,
    Omit<HTMLAttributes<HTMLElement>, 'children' | 'className' | 'style' | 'slot'> {
  /** Static children, or a function that receives the state of the step. */
  children?:
    | ReactNode
    | ((values: StepsItemRenderProps & { defaultChildren: ReactNode | undefined }) => ReactNode);

  /** The element to render. @default "li" */
  as?: ElementType;

  // Slot values for React rendering.
  slot?: string | null;
}
