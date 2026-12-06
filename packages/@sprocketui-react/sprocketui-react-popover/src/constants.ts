/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import { HTMLElements } from '@necto/dom';

// The element the popover content renders as.
export const DEFAULT_POPOVER_TAG: keyof HTMLElementTagNameMap = HTMLElements.Div;

// Component display names.
export const POPOVER_NAME = 'Popover' as const;
export const POPOVER_ARROW_NAME = 'PopoverArrow' as const;
export const POPOVER_CLOSE_NAME = 'PopoverClose' as const;
export const POPOVER_TRIGGER_NAME = 'PopoverTrigger' as const;
export const POPOVER_CONTENT_NAME = 'PopoverContent' as const;

// Distance in pixels between the content and what it is anchored to.
export const POPOVER_OFFSET: number = 8 as const;

// Space in pixels kept between the content and the edge of the viewport.
export const POPOVER_CONTAINER_PADDING: number = 8 as const;

// How long the pointer rests on a hover trigger before the popover opens, in milliseconds.
export const POPOVER_HOVER_DELAY: number = 200 as const;

// How long after the pointer or focus leaves a hover popover it closes, in milliseconds.
export const POPOVER_HOVER_CLOSE_DELAY: number = 150 as const;

// How long the enter and exit states last, in milliseconds.
export const POPOVER_TRANSITION_DURATION: number = 150 as const;
