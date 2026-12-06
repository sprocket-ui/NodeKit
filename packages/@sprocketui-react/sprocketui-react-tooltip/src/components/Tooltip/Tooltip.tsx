/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

'use client';

import { useMemo, useRef } from 'react';

import { TooltipArrow } from '../TooltipArrow';
import { TOOLTIP_NAME } from '../../constants';
import { TooltipContext } from '../../contexts';
import { useTooltipTrigger } from '../../hooks';
import { TooltipContent } from '../TooltipContent';
import { TooltipTrigger } from '../TooltipTrigger';

import type { TooltipProps } from './Tooltip.types';
import type { RefObject, ReactElement } from 'react';

/**
 * @internal
 * Internal render function for the Tooltip component.
 *
 * Tooltip is a logical context provider and renders no DOM element of its own,
 * matching the behavior of Radix UI and React Aria Components. The `ref` parameter
 * is accepted for API consistency with the rest of the Sprocket component family
 * but is intentionally unused.
 */
function TooltipFn(props: TooltipProps): ReactElement {
  const { children, closeOnContentHover = false, ...options } = props;

  const isContentHoveredRef: RefObject<boolean> = useRef(false);
  const triggerRef: RefObject<Element | null> = useRef<Element | null>(null);

  const { open, close, isOpen, triggerProps, tooltipProps } = useTooltipTrigger(
    options,
    triggerRef,
    closeOnContentHover ? isContentHoveredRef : undefined
  );

  const contextValue = useMemo(
    () => ({
      open,
      close,
      isOpen,
      triggerRef,
      triggerProps,
      tooltipId: tooltipProps.id,
      isContentHoveredRef: closeOnContentHover ? isContentHoveredRef : undefined
    }),
    [
      open,
      close,
      isOpen,
      triggerRef,
      triggerProps,
      tooltipProps.id,
      closeOnContentHover,
      isContentHoveredRef
    ]
  );

  return <TooltipContext.Provider value={contextValue}>{children}</TooltipContext.Provider>;
}

/**
 * A Tooltip component for Sprocket UI.
 * Provides context for Tooltip.Trigger and Tooltip.Content. Renders no DOM element.
 */
/**
 * A Tooltip component for Sprocket UI.
 *
 * The root renders no element of its own, so it takes no ref. Refs belong on
 * the trigger child or on Tooltip.Content.
 */
export const Tooltip: typeof TooltipFn & {
  displayName?: string;
  Root: typeof TooltipFn;
  Trigger: typeof TooltipTrigger;
  Content: typeof TooltipContent;
  Arrow: typeof TooltipArrow;
} = Object.assign(TooltipFn, {
  Root: TooltipFn,
  Trigger: TooltipTrigger,
  Content: TooltipContent,
  Arrow: TooltipArrow
});

Tooltip.displayName = TOOLTIP_NAME;
