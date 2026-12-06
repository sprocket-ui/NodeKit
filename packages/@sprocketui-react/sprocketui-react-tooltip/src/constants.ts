/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import { HTMLElements } from '@necto/dom';

export const DEFAULT_TOOLTIP_TAG: keyof HTMLElementTagNameMap = HTMLElements.Div;

export const TOOLTIP_NAME = 'Tooltip' as const;
export const TOOLTIP_ARROW_NAME = 'TooltipArrow' as const;
export const TOOLTIP_TRIGGER_NAME = 'TooltipTrigger' as const;
export const TOOLTIP_CONTENT_NAME = 'TooltipContent' as const;

export const TOOLTIP_TRIGGER_DELAY: number = 1500 as const;
export const TOOLTIP_TRIGGER_COOLDOWN: number = 150 as const;

export const TOOLTIP_HOVER_GROUP = 'sprocket:tooltip' as const;
