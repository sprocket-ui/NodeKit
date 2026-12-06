/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import type { CSSProperties, HTMLAttributes, ReactNode, RefObject } from 'react';

/** Render props for the PopoverArrow component. */
export interface PopoverArrowRenderProps {
  /** The side of the anchor the popover is on. */
  placement: 'top' | 'bottom' | 'left' | 'right' | null;
}

/** Props for the PopoverArrow component. */
export interface PopoverArrowProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'className' | 'style' | 'children'
> {
  /** Ref to the arrow element. */
  ref?: RefObject<HTMLDivElement | null>;

  /** Width of the default arrow in pixels. @default 10 */
  width?: number;

  /** Height of the default arrow in pixels. @default 5 */
  height?: number;

  /** Arrow content or render function. Replaces the default arrow. */
  children?: ReactNode | ((renderProps: PopoverArrowRenderProps) => ReactNode);

  /** Custom styles for the arrow element. */
  style?: CSSProperties;

  /** CSS class name for the arrow element. */
  className?: string;
}
