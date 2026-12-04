/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

/**
 * HTML-style options shared by every Sprocket checkbox group implementation.
 */
export interface CheckboxGroupOptions {
  /** The id of the group element. */
  id?: string;

  /** The values of the selected checkboxes (controlled). */
  value?: string[];

  /** The values of the checkboxes selected at first (uncontrolled). */
  defaultValue?: string[];

  /** The name each checkbox in the group submits with the form. */
  name?: string;

  /** The id of the form the checkboxes belong to. */
  form?: string;

  /** Whether every checkbox in the group is disabled (HTML-style). */
  disabled?: boolean;

  /** Whether at least one checkbox must be selected before the form can be submitted (HTML-style). */
  required?: boolean;

  /** Whether the checkboxes can be focused but not changed (HTML-style). */
  readOnly?: boolean;
}
