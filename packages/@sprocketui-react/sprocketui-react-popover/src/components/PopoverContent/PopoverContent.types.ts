/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import type { ElementType } from 'react';
import type { RenderProps } from '@necto-react/types';
import type { UsePopoverContentOptions } from '../../hooks';

/** Render props for the PopoverContent component. */
export interface PopoverContentRenderProps {
  /** The resolved placement of the popover. */
  placement: string | null;

  /** Whether the popover is currently open. */
  isOpen: boolean;

  /** Whether the popover has just opened and is in its entering state. */
  isEntering: boolean;

  /** Whether the popover has closed and is in its exiting state. */
  isExiting: boolean;

  /** Closes the popover. */
  close: () => void;
}

/** Props for the PopoverContent component. */
export interface PopoverContentProps<T extends ElementType = 'div'>
  extends RenderProps<PopoverContentRenderProps>, Omit<UsePopoverContentOptions<T>, 'triggerRef'> {
  /** Slot name for context props. */
  slot?: string | null;
}
