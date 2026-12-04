/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import type { StepsOrientation } from './orientation';

export interface StepsOptions {
  /** The id of the element that lists the steps. */
  id?: string;

  /**
   * The index of the current step, counted from 0 (controlled). Steps before
   * it are complete. A value equal to the number of steps marks all of them complete.
   */
  value?: number;

  /**
   * The index of the step that starts out current (uncontrolled).
   * @default 0
   */
  defaultValue?: number;

  /**
   * The direction the steps are laid out in.
   * @default "horizontal"
   */
  orientation?: StepsOrientation;
}
