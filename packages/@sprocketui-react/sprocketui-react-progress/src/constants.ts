/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import { LOCALE } from '@necto/constants';
import { HTMLElements } from '@necto/dom';
import { ProgressFormatValues, StepsOrientationValues } from '@sprocketui-types/progress';

import type { StepsOrientation } from '@sprocketui-types/progress';

// The component's display name, also used to build its internal class name.
export const PROGRESS_NAME = 'Progress' as const;

// The locale values are formatted for when none is given.
export const DEFAULT_LOCALE: string = LOCALE.CODES.en_US;

// How the value is described when no format is given.
export const DEFAULT_FORMAT: ProgressFormatValues.Percent = ProgressFormatValues.Percent;

// The element rendered when "as" is not set.
export const DEFAULT_PROGRESS_TAG: keyof HTMLElementTagNameMap = HTMLElements.Div;

// Time in ms without a change before progress is reported as hung.
export const DEFAULT_HUNG_TIMEOUT: number = 5000 as const;

export const ALLOWED_EXTERNAL_PROPS = ['id', 'aria-labelledby', 'aria-describedby'] as const;

// The steps list's display name, also used to build its internal class name.
export const STEPS_NAME = 'Steps' as const;

// The step's display name, also used to build its internal class name.
export const STEPS_ITEM_NAME = 'StepsItem' as const;

// The step indicator's display name, also used to build its internal class name.
export const STEPS_INDICATOR_NAME = 'StepsIndicator' as const;

// The step separator's display name, also used to build its internal class name.
export const STEPS_SEPARATOR_NAME = 'StepsSeparator' as const;

// The step content's display name, also used to build its internal class name.
export const STEPS_CONTENT_NAME = 'StepsContent' as const;

// The step title's display name, also used to build its internal class name.
export const STEPS_TITLE_NAME = 'StepsTitle' as const;

// The step description's display name, also used to build its internal class name.
export const STEPS_DESCRIPTION_NAME = 'StepsDescription' as const;

// The index of the step that starts out current when none is given.
export const DEFAULT_STEPS_VALUE: number = 0 as const;

// What screen readers are told about a step that is complete, when no label is given.
export const DEFAULT_STEPS_COMPLETED_LABEL: string = 'Completed' as const;

// The direction the steps are laid out in when none is given.
export const DEFAULT_STEPS_ORIENTATION: StepsOrientation = StepsOrientationValues.Horizontal;

// The element the steps list renders when "as" is not set.
export const DEFAULT_STEPS_TAG: keyof HTMLElementTagNameMap = HTMLElements.Ol;

// The element a step renders when "as" is not set.
export const DEFAULT_STEPS_ITEM_TAG: keyof HTMLElementTagNameMap = HTMLElements.Li;

// The element the step indicator renders when "as" is not set.
export const DEFAULT_STEPS_INDICATOR_TAG: keyof HTMLElementTagNameMap = HTMLElements.Span;

// The element the step separator renders when "as" is not set.
export const DEFAULT_STEPS_SEPARATOR_TAG: keyof HTMLElementTagNameMap = HTMLElements.Span;

// The element the step content renders when "as" is not set.
export const DEFAULT_STEPS_CONTENT_TAG: keyof HTMLElementTagNameMap = HTMLElements.Div;

// The element the step title renders when "as" is not set.
export const DEFAULT_STEPS_TITLE_TAG: keyof HTMLElementTagNameMap = HTMLElements.Span;

// The element the step description renders when "as" is not set.
export const DEFAULT_STEPS_DESCRIPTION_TAG: keyof HTMLElementTagNameMap = HTMLElements.Span;
