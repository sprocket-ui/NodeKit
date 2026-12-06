/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

/**
 * The directions a list of steps can be laid out in.
 */
export enum StepsOrientationValues {
  Vertical = 'vertical',
  Horizontal = 'horizontal'
}

/**
 * String literal type for allowed steps orientation.
 */
export type StepsOrientation = `${StepsOrientationValues}`;
