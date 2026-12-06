/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

'use client';

import { useContext } from 'react';
import { Arrow } from '@necto-react/popper';

import { POPOVER_ARROW_NAME } from '../../constants';
import { PopoverArrowContext } from '../../contexts';

import type { ReactElement } from 'react';
import type { PopoverArrowProps } from './PopoverArrow.types';

/**
 * @internal
 * Internal render function for the PopoverArrow component.
 */
function PopoverArrowFn(props: PopoverArrowProps): ReactElement {
  const { placement, arrowX, arrowY, arrowRef } = useContext(PopoverArrowContext);

  return <Arrow ref={arrowRef} arrowX={arrowX} arrowY={arrowY} placement={placement} {...props} />;
}

/**
 * A PopoverArrow component for Sprocket UI.
 * Renders inside Popover.Content and points at what the popover is anchored to.
 */
export const PopoverArrow: typeof PopoverArrowFn & {
  displayName?: string;
  Root: typeof PopoverArrowFn;
} = Object.assign(PopoverArrowFn, {
  Root: PopoverArrowFn
});

PopoverArrow.displayName = POPOVER_ARROW_NAME;
