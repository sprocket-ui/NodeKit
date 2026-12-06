/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import type { ElementType } from 'react';
import type { RenderProps } from '@necto-react/types';

/** Props for the PopoverClose component. */
export interface PopoverCloseProps<T extends ElementType = 'button'> extends RenderProps<object> {
  /** The element type to render as. @default 'button' */
  elementType?: T;

  /** Shorthand for elementType. */
  as?: T;

  /** Slot name for context props. */
  slot?: string | null;

  /**
   * When true, renders no button of its own and makes its single child the
   * close button, the way Popover.Trigger treats its child.
   * @default false
   */
  asChild?: boolean;

  /** Whether the button is disabled. @default false */
  isDisabled?: boolean;
}
