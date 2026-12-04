/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

// oxlint-disable typescript/no-explicit-any -- Props records require any.

'use client';

import {
  useRole,
  usePopper,
  useDismiss,
  useInteractions,
  useTransitionStyles
} from '@necto-react/popper';
import { defu } from 'defu';
import { mergeProps } from '@necto/mergers';
import { getScrollAncestors } from '@necto/dom';
import { useHover } from '@necto-react/hooks';
import { useMemo, useRef, useEffect, useCallback, useState } from 'react';
import { flip, hide, shift, arrow, offset, autoUpdate, createMiddleware } from '@necto/popper';

import { DEFAULT_TOOLTIP_TAG } from '../../constants';

import type { ElementType } from 'react';
import type { TooltipState } from '../../types';
import type { UseTooltipContentOptions, UseTooltipContentReturn } from './useTooltipContent.types';

/**
 * Hook for the TooltipContent component.
 * Handles popper positioning, transitions, arrow middleware,
 * and hover interactions for the tooltip content.
 *
 * @template T The element type to render as.
 * @param options - Configuration options for the tooltip content.
 * @param state - The tooltip open/close state.
 * @returns Props, styles, and refs for the tooltip content element.
 */
export function useTooltipContent<T extends ElementType = typeof DEFAULT_TOOLTIP_TAG>(
  options: UseTooltipContentOptions<T>,
  state: TooltipState
): UseTooltipContentReturn<T> {
  const {
    elementType,
    placement = 'top',
    offset: offsetValue = 6,
    transitionDuration = 150
  } = defu(options, {
    elementType: options.elementType || options.as || DEFAULT_TOOLTIP_TAG
  });

  // Extract refs directly from options to avoid defu potentially
  // deep-merging RefObjects.
  const triggerRef = options.triggerRef;
  const isContentHoveredRef = options.isContentHoveredRef;

  const { isOpen } = state;

  const [arrowElement, setArrowElement] = useState<HTMLDivElement | null>(null);
  const arrowRef = useCallback((node: HTMLDivElement | null) => {
    setArrowElement(node);
  }, []);
  const contentCloseTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { hoverProps, isHovered } = useHover({
    onHoverStart: () => {
      if (!isContentHoveredRef) {
        return;
      }

      (isContentHoveredRef as { current: boolean }).current = true;
      if (contentCloseTimeoutRef.current) {
        clearTimeout(contentCloseTimeoutRef.current);
        contentCloseTimeoutRef.current = null;
      }

      state.open(true);
    },
    onHoverEnd: () => {
      if (!isContentHoveredRef) {
        return;
      }

      (isContentHoveredRef as { current: boolean }).current = false;
      if (contentCloseTimeoutRef.current) {
        clearTimeout(contentCloseTimeoutRef.current);
      }

      contentCloseTimeoutRef.current = setTimeout(() => {
        contentCloseTimeoutRef.current = null;

        // The pointer may have moved back onto the trigger, which keeps the tooltip open.
        if (!isContentHoveredRef?.current && !triggerRef?.current?.matches(':hover')) {
          state.close();
        }
      }, 150);
    }
  });

  // The content can unmount while hovered (Escape, press, controlled close), in
  // which case no hover-end event fires. Reset so the trigger can close it again.
  useEffect(() => {
    return (): void => {
      if (contentCloseTimeoutRef.current) {
        clearTimeout(contentCloseTimeoutRef.current);
        contentCloseTimeoutRef.current = null;
      }

      if (isContentHoveredRef) {
        (isContentHoveredRef as { current: boolean }).current = false;
      }
    };
  }, [isContentHoveredRef]);

  const middleware = useMemo(() => {
    // The nearest ancestor that scrolls or clips the trigger, if there is one.
    const trigger: Element | null | undefined = triggerRef?.current;
    const clippingAncestor = trigger
      ? getScrollAncestors(trigger).find((ancestor): ancestor is Element => 'nodeType' in ancestor)
      : undefined;

    return [
      offset(offsetValue),
      flip(),
      shift(),
      arrow({ element: arrowElement }),

      // Reports when the trigger has left the viewport.
      hide(),

      // The content is portalled out of any scrolling box, so it would stay on
      // screen after its trigger has scrolled out of view inside one. This
      // reports the trigger being clipped by that box.
      createMiddleware('hideClipped', (state) =>
        clippingAncestor ? hide({ boundary: clippingAncestor }).fn(state) : {}
      )
    ];
    // `isOpen` is a dependency so the ancestor is looked up once the trigger is mounted.
  }, [offsetValue, arrowElement, triggerRef, isOpen]);

  const {
    refs,
    floatingStyles,
    placement: finalPlacement,
    isPositioned,
    middlewareData
  } = usePopper({
    placement,
    middleware,
    open: isOpen,
    transform: false,
    reference: triggerRef?.current,
    whileElementsMounted: autoUpdate
  });

  const dismiss = useDismiss({
    open: isOpen,
    // A press on the trigger is not an outside press: whether it closes the
    // tooltip is decided by the trigger's own shouldCloseOnPress option.
    outsidePress: (event: MouseEvent): boolean =>
      !triggerRef?.current?.contains(event.target as Node | null),
    onOpenChange: (open) => {
      if (!open) state.close();
    }
  });

  const role = useRole({
    open: isOpen,
    role: 'tooltip'
  });

  const { getFloatingProps } = useInteractions([dismiss, role]);

  const { isMounted, styles: transitionStyles } = useTransitionStyles({
    open: isOpen && isPositioned,
    duration: transitionDuration,
    initial: {
      opacity: 0
    },
    openStyles: {
      opacity: 1
    }
  });

  const sprocketState: string[] = [];
  if (isHovered) {
    sprocketState.push('hover');
  }

  if (isOpen) {
    sprocketState.push('open');
  }

  const contentProps: Record<string, any> = mergeProps(hoverProps, {
    role: 'tooltip',
    'data-open': isOpen ? 'true' : undefined,
    'data-hover': isHovered ? 'true' : undefined,
    'data-sprocket-state': sprocketState.length > 0 ? sprocketState.join(' ') : undefined
  });

  const arrowData = middlewareData?.arrow as { x?: number; y?: number } | undefined;

  const isReferenceHidden: boolean =
    Boolean((middlewareData?.hide as { referenceHidden?: boolean } | undefined)?.referenceHidden) ||
    Boolean(
      (middlewareData?.hideClipped as { referenceHidden?: boolean } | undefined)?.referenceHidden
    );

  return {
    refs,
    arrowRef,
    isHovered,
    isMounted,
    isPositioned,
    isReferenceHidden,
    contentProps,
    floatingStyles,
    finalPlacement,
    transitionStyles,
    getFloatingProps,
    arrowX: arrowData?.x,
    arrowY: arrowData?.y,
    elementType: elementType as T
  };
}
