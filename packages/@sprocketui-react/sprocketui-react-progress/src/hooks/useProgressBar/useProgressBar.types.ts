/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import type { HTMLAttributes } from 'react';
import type { ProgressBarOptions } from '@sprocketui-types/progress';

export interface UseProgressBarOptions
  extends
    Omit<
      HTMLAttributes<HTMLElement>,
      keyof ProgressBarOptions | 'children' | 'className' | 'style' | 'slot'
    >,
    ProgressBarOptions {
  /** Time in ms before the progress bar is considered hung. @default 5000 */
  hungTimeout?: number;
}

export type UseProgressBarReturn = Readonly<{
  labelProps?: HTMLAttributes<any>;

  progressBarProps: HTMLAttributes<any>;

  /** Progress as a fraction between 0 and 1. */
  percentage: number;
  /** The formatted value, as announced to assistive technology. Undefined when indeterminate. */
  valueText: string | undefined;

  isIndeterminate: boolean;

  isHung: boolean;
}>;
