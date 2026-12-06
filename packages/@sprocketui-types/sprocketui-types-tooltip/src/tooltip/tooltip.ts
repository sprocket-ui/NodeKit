/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import type { TooltipPlacement } from './placement';

export interface TooltipOptions {
  // Whether the tooltip is currently playing its enter animation.
  entering?: boolean;

  // Distance in pixels between the tooltip and its trigger element.
  offset?: number;

  // Whether the tooltip is currently playing its exit animation.
  exiting?: boolean;

  // Whether the tooltip is open by default (uncontrolled).
  defaultOpen?: boolean;

  // Whether the tooltip should flip to the opposite side when there
  // is not enough space in the preferred placement.
  shouldFlip?: boolean;

  // Padding in pixels between the tooltip and the container edges.
  containerPadding?: number;

  // Offset in pixels of the arrow from the tooltip edge.
  arrowOffset?: number;

  // Placement of the tooltip relative to its trigger element.
  placement?: TooltipPlacement;
}
