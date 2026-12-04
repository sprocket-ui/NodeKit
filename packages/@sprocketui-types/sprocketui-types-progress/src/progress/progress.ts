/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import type { LOCALE } from '@necto/constants';

import type { ProgressFormats } from './format';

export interface ProgressOptions {
  /**
   * The current progress value.
   * Should be between minValue and maxValue.
   * @default 0
   */
  value?: number;

  /**
   * The minimum value of the progress bar.
   * @default 0
   */
  minValue?: number;

  /**
   * The maximum value of the progress bar.
   * @default 100
   */
  maxValue?: number;

  /**
   * Whether the progress bar is in an indeterminate state.
   * When true, shows a loading animation instead of a specific progress value.
   * @default false
   */
  isIndeterminate?: boolean;

  /**
   * How the progress value is described to assistive technology. One of:
   * - a built-in format name: "percent", "decimal" or "fraction"
   * - Intl.NumberFormat options, built into a formatter for `locale`
   * - a ready-made Intl.NumberFormat
   * @default "percent"
   * @example
   * ```ts
   * formatOptions: "fraction"
   * formatOptions: { style: "unit", unit: "megabyte" }
   * ```
   */
  formatOptions?: ProgressFormats | Intl.NumberFormatOptions | Intl.NumberFormat;

  /**
   * The locale used to format the value. Ignored when `formatOptions` is a
   * ready-made Intl.NumberFormat, which carries its own.
   * @default "en-US"
   */
  locale?: `${(typeof LOCALE.CODES)[keyof typeof LOCALE.CODES]}` | (string & {});

  /**
   * A custom label for the progress value.
   * If not provided, the value will be automatically formatted using formatOptions.
   * Useful for providing custom descriptions like "3 of 10 files uploaded".
   *
   * @example
   * ```ts
   * valueLabel: "3 of 10 files"
   * valueLabel: "Loading..."
   * ```
   */
  label?: string;
}
