/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

'use client';

import { useMemo, useRef } from 'react';

import { PopoverArrow } from '../PopoverArrow';
import { PopoverClose } from '../PopoverClose';
import { POPOVER_NAME } from '../../constants';
import { PopoverContext } from '../../contexts';
import { usePopoverTrigger } from '../../hooks';
import { PopoverContent } from '../PopoverContent';
import { PopoverTrigger } from '../PopoverTrigger';

import type { PopoverProps } from './Popover.types';
import type { RefObject, ReactElement } from 'react';
import type { PopoverContextValue } from '../../contexts';

/**
 * @internal
 * Internal render function for the Popover component.
 */
function PopoverFn(props: PopoverProps): ReactElement {
  const { children, ...options } = props;

  const triggerRef: RefObject<Element | null> = useRef<Element | null>(null);

  const { open, close, toggle, isOpen, triggerProps, popoverProps } = usePopoverTrigger(
    options,
    triggerRef
  );

  const contextValue: PopoverContextValue = useMemo(
    (): PopoverContextValue => ({
      open,
      close,
      toggle,
      isOpen,
      triggerRef,
      triggerProps,
      popoverProps,
      trigger: options.trigger ?? 'press'
    }),
    [open, close, toggle, isOpen, triggerRef, triggerProps, popoverProps, options.trigger]
  );

  return <PopoverContext.Provider value={contextValue}>{children}</PopoverContext.Provider>;
}

/**
 * A Popover component for Sprocket UI.
 *
 * The root renders no element of its own, so it takes no ref. Refs belong on
 * the trigger child or on Popover.Content.
 */
export const Popover: typeof PopoverFn & {
  displayName?: string;
  Root: typeof PopoverFn;
  Trigger: typeof PopoverTrigger;
  Content: typeof PopoverContent;
  Close: typeof PopoverClose;
  Arrow: typeof PopoverArrow;
} = Object.assign(PopoverFn, {
  Root: PopoverFn,
  Trigger: PopoverTrigger,
  Content: PopoverContent,
  Close: PopoverClose,
  Arrow: PopoverArrow
});

Popover.displayName = POPOVER_NAME;
