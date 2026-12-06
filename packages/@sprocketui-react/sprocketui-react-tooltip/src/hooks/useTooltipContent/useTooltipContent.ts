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
import { mergeProps, mergeDefaults } from '@necto/mergers';
import { useHover } from '@necto-react/hooks';
import { getScrollAncestors } from '@necto/dom';
import { useLocalState } from '@necto-react/state';
import { useMemo, useRef, useEffect, useCallback } from 'react';
import { flip, hide, shift, arrow, offset, autoUpdate, createMiddleware } from '@necto/popper';

import { DEFAULT_TOOLTIP_TAG } from '../../constants';

import type { Middleware } from '@necto/popper';
import type { ElementType, RefObject } from 'react';
import type { LocalStateResult } from '@necto-react/state';
import type { UseTooltipTriggerReturn } from '../useTooltipTrigger';
import type { UseDismissReturn, UseRoleReturn } from '@necto-react/popper';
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
  state: Pick<UseTooltipTriggerReturn, 'isOpen' | 'open' | 'close'>
): UseTooltipContentReturn<T> {
  const {
    elementType,
    placement = 'top',
    offset: offsetValue = 6,
    transitionDuration = 150
  } = mergeDefaults(options, {
    elementType: (options.elementType || options.as || DEFAULT_TOOLTIP_TAG) as T
  });

  const triggerRef: RefObject<Element | null> | undefined = options.triggerRef;
  const isContentHoveredRef: RefObject<boolean> | undefined = options.isContentHoveredRef;

  const { isOpen } = state;

  const arrowState: LocalStateResult<HTMLDivElement | null> = useLocalState<HTMLDivElement | null>(
    null
  );

  const arrowRef = useCallback(
    (node: HTMLDivElement | null): void => arrowState.set(node),
    [arrowState.set]
  );

  const contentCloseTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { hoverProps, isHovered } = useHover({
    onHoverStart: () => {
      if (!isContentHoveredRef) {
        return;
      }

      isContentHoveredRef.current = true;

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

      isContentHoveredRef.current = false;

      if (contentCloseTimeoutRef.current) {
        clearTimeout(contentCloseTimeoutRef.current);
      }

      contentCloseTimeoutRef.current = setTimeout(() => {
        contentCloseTimeoutRef.current = null;

        if (!isContentHoveredRef?.current && !triggerRef?.current?.matches(':hover')) {
          state.close();
        }
      }, 150);
    }
  });

  useEffect(() => {
    return (): void => {
      if (contentCloseTimeoutRef.current) {
        clearTimeout(contentCloseTimeoutRef.current);
        contentCloseTimeoutRef.current = null;
      }

      if (isContentHoveredRef) {
        isContentHoveredRef.current = false;
      }
    };
  }, [isContentHoveredRef]);

  const middleware: Middleware[] = useMemo(() => {
    const trigger: Element | null | undefined = triggerRef?.current;
    const clippingAncestor: Element | undefined = trigger
      ? getScrollAncestors(trigger).find((ancestor): ancestor is Element => 'nodeType' in ancestor)
      : undefined;

    return [
      hide(),
      flip(),
      shift(),
      offset(offsetValue),
      arrow({ element: arrowState.value }),
      createMiddleware('hideClipped', (state) =>
        clippingAncestor ? hide({ boundary: clippingAncestor }).fn(state) : {}
      )
    ];
  }, [offsetValue, arrowState.value, triggerRef, isOpen]);

  const {
    refs,
    isPositioned,
    floatingStyles,
    middlewareData,
    placement: finalPlacement
  } = usePopper({
    placement,
    middleware,
    open: isOpen,
    transform: false,
    reference: triggerRef?.current,
    whileElementsMounted: autoUpdate
  });

  const dismiss: UseDismissReturn = useDismiss({
    open: isOpen,
    outsidePress: (event: MouseEvent): boolean =>
      !triggerRef?.current?.contains(event.target as Node | null),
    onOpenChange: (open) => {
      if (!open) state.close();
    }
  });

  const role: UseRoleReturn = useRole({
    open: isOpen,
    role: 'tooltip'
  });

  const { getFloatingProps } = useInteractions([dismiss, role]);

  const { isMounted, styles: transitionStyles } = useTransitionStyles({
    initial: {
      opacity: 0
    },
    openStyles: {
      opacity: 1
    },
    duration: transitionDuration,
    open: isOpen && isPositioned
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

  const { x: arrowX, y: arrowY } = (middlewareData?.arrow ?? {}) as { x?: number; y?: number };

  const isReferenceHidden: boolean =
    Boolean((middlewareData?.hide as { referenceHidden?: boolean } | undefined)?.referenceHidden) ||
    Boolean(
      (middlewareData?.hideClipped as { referenceHidden?: boolean } | undefined)?.referenceHidden
    );

  return {
    refs,
    arrowX,
    arrowY,
    arrowRef,
    isHovered,
    isMounted,
    isPositioned,
    contentProps,
    floatingStyles,
    finalPlacement,
    transitionStyles,
    getFloatingProps,
    isReferenceHidden,
    elementType: elementType as T
  };
}
