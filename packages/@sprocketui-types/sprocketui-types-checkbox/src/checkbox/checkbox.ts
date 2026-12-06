/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

/**
 * HTML-style options shared by every Sprocket checkbox implementation.
 */
export interface CheckboxOptions {
  /** The id of the checkbox input. */
  id?: string;

  /** The name submitted with the form. */
  name?: string;

  /** The value submitted with the form when the checkbox is selected. */
  value?: string;

  /** The id of the form the checkbox belongs to. */
  form?: string;

  /** Whether the checkbox is disabled (HTML-style). */
  disabled?: boolean;

  /** Whether the checkbox must be selected before its form can be submitted (HTML-style). */
  required?: boolean;

  /** Whether the checkbox can be focused but not changed (HTML-style). */
  readOnly?: boolean;

  /** Whether the checkbox takes focus when it mounts. */
  autoFocus?: boolean;
}
