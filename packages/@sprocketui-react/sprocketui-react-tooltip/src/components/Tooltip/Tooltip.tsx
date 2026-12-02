/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

// oxlint-disable react-hooks/rules-of-hooks -- Internal Fn pattern, called via forwardRef.
// oxlint-disable no-unused-vars -- ref is part of the public signature for API consistency.

'use client';

import { forwardRef, useMemo, useRef } from 'react';

import { TooltipArrow } from '../TooltipArrow';
import { TOOLTIP_NAME } from '../../constants';
import { TooltipContext } from '../../contexts';
import { TooltipContent } from '../TooltipContent';
import { TooltipTrigger } from '../TooltipTrigger';
import { useTooltipTrigger, useTooltipTriggerState } from '../../hooks/useTooltipTrigger';

import type {
  RefObject,
  ForwardedRef,
  ReactElement,
  RefAttributes,
  ForwardRefExoticComponent
} from 'react';
import type { TooltipState } from '../../types';
import type { TooltipProps } from './Tooltip.types';

/**
 * @internal
 * Internal render function for the Tooltip component.
 *
 * Tooltip is a logical context provider and renders no DOM element of its own,
 * matching the behavior of Radix UI and React Aria Components. The `ref` parameter
 * is accepted for API consistency with the rest of the Sprocket component family
 * but is intentionally unused.
 */
function TooltipFn(props: TooltipProps, ref: ForwardedRef<HTMLElement>): ReactElement {
  const { children, closeOnContentHover = false, ...options } = props;

  const state: TooltipState = useTooltipTriggerState(options);
  const isContentHoveredRef: RefObject<boolean> = useRef(false);
  const triggerRef: RefObject<Element | null> = useRef<Element | null>(null);

  const { triggerProps, tooltipProps } = useTooltipTrigger(
    options,
    state,
    triggerRef,
    closeOnContentHover ? isContentHoveredRef : undefined
  );

  const contextValue = useMemo(
    () => ({
      triggerRef,
      triggerProps,
      open: state.open,
      close: state.close,
      isOpen: state.isOpen,
      tooltipId: tooltipProps.id,
      isContentHoveredRef: closeOnContentHover ? isContentHoveredRef : undefined
    }),
    [
      triggerRef,
      triggerProps,
      state.open,
      state.close,
      state.isOpen,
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
export const Tooltip: ForwardRefExoticComponent<
  Omit<TooltipProps, 'ref'> & RefAttributes<HTMLElement>
> & {
  Root: ForwardRefExoticComponent<Omit<TooltipProps, 'ref'> & RefAttributes<HTMLElement>>;
  Trigger: typeof TooltipTrigger;
  Content: typeof TooltipContent;
  Arrow: typeof TooltipArrow;
} = Object.assign(
  forwardRef<HTMLElement, Omit<TooltipProps, 'ref'>>(
    (props: Omit<TooltipProps, 'ref'>, ref: ForwardedRef<HTMLElement>) =>
      TooltipFn(props as TooltipProps, ref)
  ),
  {
    Root: forwardRef<HTMLElement, Omit<TooltipProps, 'ref'>>(
      (props: Omit<TooltipProps, 'ref'>, ref: ForwardedRef<HTMLElement>) =>
        TooltipFn(props as TooltipProps, ref)
    ),
    Trigger: TooltipTrigger,
    Content: TooltipContent,
    Arrow: TooltipArrow
  }
);

Tooltip.displayName = TOOLTIP_NAME;
