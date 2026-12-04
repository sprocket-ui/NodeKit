/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import type { ElementType, ReactNode } from 'react';
import type { RenderProps } from '@necto-react/types';
import type { UseProgressOptions } from '../../hooks/useProgress';

export interface ProgressRenderProps {
  /** Progress as a fraction between 0 and 1. */
  percentage: number;
  /** The formatted value. Undefined when indeterminate. */
  valueText: string | undefined;
  isIndeterminate: boolean;
  isHung: boolean;
  /** Whether the value has reached the maximum. Never true when indeterminate. */
  isComplete: boolean;
}

export interface ProgressProps<T extends ElementType = 'div'>
  extends Omit<RenderProps<ProgressRenderProps>, 'children'>, UseProgressOptions {
  /** Static children, or a function that receives the current progress state. */
  children?:
    | ReactNode
    | ((values: ProgressRenderProps & { defaultChildren: ReactNode | undefined }) => ReactNode);

  /** The element type to render as. @default 'div' */
  elementType?: T;

  /** Shorthand for elementType. */
  as?: T;

  /** Slot name for context props. */
  slot?: string | null;
}
