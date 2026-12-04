/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

/**
 * The built-in ways a progress bar can describe its value.
 */
export enum ProgressFormatValues {
  /** Progress through the range as a percentage, such as "50%". */
  Percent = 'percent',

  /** The value as a plain number, such as "50". */
  Decimal = 'decimal',

  /** The value out of the size of the range, such as "5 of 10". */
  Fraction = 'fraction'
}

/**
 * String literal type for the built-in progress bar formats.
 */
export type ProgressFormats = `${ProgressFormatValues}`;
