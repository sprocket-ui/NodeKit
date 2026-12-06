/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import type { PopoverPlacement } from '@sprocketui-types/popover';
import type { CSSProperties, ElementType, RefObject } from 'react';

/** Options for usePopoverContent hook. */
export interface UsePopoverContentOptions<T extends ElementType = 'div'> {
  /** The element type to render as. @default 'div' */
  elementType?: T;

  /** Shorthand for elementType. */
  as?: T;

  /**
   * Placement of the content relative to what it is anchored to: a side, or a
   * side with `-start` or `-end` to line it up with that end of the anchor.
   * @default 'bottom'
   */
  placement?: PopoverPlacement;

  /** Distance in pixels from what the content is anchored to. @default 8 */
  offset?: number;

  /** Space in pixels kept between the content and the edge of the viewport. @default 8 */
  containerPadding?: number;

  /** Space in pixels kept between the arrow and the corners of the content. @default 0 */
  arrowPadding?: number;

  /** Duration of the entering and exiting states in ms. @default 150 */
  transitionDuration?: number;

  /** Whether focus moves into the content when it opens. @default true */
  autoFocus?: boolean;

  /** Whether focus returns to the trigger when the content closes while focus is inside it. @default true */
  shouldRestoreFocus?: boolean;

  /** Whether the Escape key closes the popover. @default true */
  shouldCloseOnEscape?: boolean;

  /** Whether pressing outside the content closes the popover. @default true */
  shouldCloseOnOutsidePress?: boolean;

  /** Ref to the trigger element. */
  triggerRef?: RefObject<Element | null>;

  /** Ref to an element to position against in place of the trigger. */
  anchorRef?: RefObject<Element | null>;
}

/** Return value from usePopoverContent hook. */
export type UsePopoverContentReturn<T extends ElementType = 'div'> = Readonly<{
  /** Props to spread on the content element. */
  contentProps: Record<string, any>;

  /** The resolved element type. */
  elementType: T;

  /** Popper refs (setFloating). */
  refs: { setFloating: (node: HTMLElement | null) => void };

  /** Computed floating styles from popper. */
  floatingStyles: CSSProperties;

  /** CSS custom properties for the content: the anchor's size and the transform origin. */
  cssVariables: CSSProperties;

  /** The resolved placement after flip/shift. */
  finalPlacement: string;

  /** Returns props to spread on the floating element. */
  getFloatingProps: (userProps?: Record<string, any>) => Record<string, any>;

  /** Whether the content should be in the DOM, including while it is exiting. */
  isMounted: boolean;

  /** Whether popper has calculated the position. */
  isPositioned: boolean;

  /** Whether the content has just opened and is in its entering state. */
  isEntering: boolean;

  /** Whether the content has closed and is in its exiting state. */
  isExiting: boolean;

  /** Whether the anchor is out of view. */
  isReferenceHidden: boolean;

  /** Callback ref for the arrow element (used by arrow middleware). */
  arrowRef: (node: HTMLDivElement | null) => void;

  /** Arrow x coordinate from arrow middleware. */
  arrowX?: number;

  /** Arrow y coordinate from arrow middleware. */
  arrowY?: number;
}>;
