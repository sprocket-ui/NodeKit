/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import { createContext } from 'react';

import type { Context, RefObject } from 'react';
import type { UsePopoverTriggerReturn } from '../hooks/usePopoverTrigger';

export interface PopoverContextValue extends Pick<
  UsePopoverTriggerReturn,
  'isOpen' | 'open' | 'close' | 'toggle' | 'triggerProps' | 'popoverProps'
> {
  /** Ref to the trigger element. */
  triggerRef: RefObject<Element | null>;

  /** What opens the popover. */
  trigger: 'press' | 'hover';
}

export const PopoverContext: Context<PopoverContextValue | null> =
  createContext<PopoverContextValue | null>(null);
