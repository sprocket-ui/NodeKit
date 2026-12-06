/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import { HTMLElements } from '@necto/dom';

// The checkbox's display name, also used to build its internal class name.
export const CHECKBOX_NAME = 'Checkbox' as const;

// The indicator's display name, also used to build its internal class name.
export const CHECKBOX_INDICATOR_NAME = 'CheckboxIndicator' as const;

// The checkbox group's display name, also used to build its internal class name.
export const CHECKBOX_GROUP_NAME = 'CheckboxGroup' as const;

// Marks the element drawn as the checkbox's box, which the browser's validation
// message points at. Without it, the first element inside the checkbox is used.
export const CHECKBOX_CONTROL_ATTRIBUTE = 'data-sprocket-checkbox-control' as const;

// The element the checkbox group renders when "as" is not set.
export const DEFAULT_CHECKBOX_GROUP_TAG: keyof HTMLElementTagNameMap = HTMLElements.Div;

// The element the indicator renders when "as" is not set.
export const DEFAULT_CHECKBOX_INDICATOR_TAG: keyof HTMLElementTagNameMap = HTMLElements.Span;
