/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

/**
 * Where a step stands relative to the current one.
 */
export enum StepsStatusValues {
  /** The step comes before the current one. */
  Complete = 'complete',

  /** The step is the current one. */
  Current = 'current',

  /** The step comes after the current one. */
  Upcoming = 'upcoming'
}

/**
 * String literal type for the status of a step.
 */
export type StepsStatus = `${StepsStatusValues}`;
