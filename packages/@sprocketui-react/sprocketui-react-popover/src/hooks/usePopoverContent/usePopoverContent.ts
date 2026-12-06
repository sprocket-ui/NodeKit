/**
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
  useTransitionStatus
} from '@necto-react/popper';
import { useLocalState } from '@necto-react/state';
import { nodeContains, getOwnerDocument, focusWithoutScrolling } from '@necto/dom';
import { mergeProps, mergeDefaults } from '@necto/mergers';
import { useMemo, useRef, useEffect, useCallback } from 'react';
import { flip, hide, shift, arrow, offset, autoUpdate } from '@necto/popper';

import {
  POPOVER_OFFSET,
  DEFAULT_POPOVER_TAG,
  POPOVER_CONTAINER_PADDING,
  POPOVER_TRANSITION_DURATION
} from '../../constants';

import type { Middleware } from '@necto/popper';
import type { LocalStateResult } from '@necto-react/state';
import type { UsePopoverTriggerReturn } from '../usePopoverTrigger';
import type { CSSProperties, ElementType, RefObject } from 'react';
import type { UseDismissReturn, UseRoleReturn } from '@necto-react/popper';
import type { UsePopoverContentOptions, UsePopoverContentReturn } from './usePopoverContent.types';

/**
 * Hook for the PopoverContent component.
 * Handles popper positioning, dismissal, focus management,
 * and transitions for the popover content.
 *
 * @template T The element type to render as.
 * @param options - Configuration options for the popover content.
 * @param state - The popover's open state and its close function.
 * @returns Props, styles, and refs for the popover content element.
 */
export function usePopoverContent<T extends ElementType = typeof DEFAULT_POPOVER_TAG>(
  options: UsePopoverContentOptions<T>,
  state: Pick<UsePopoverTriggerReturn, 'isOpen' | 'close'>
): UsePopoverContentReturn<T> {
  const {
    anchorRef,
    autoFocus,
    placement,
    triggerRef,
    elementType,
    arrowPadding,
    containerPadding,
    shouldRestoreFocus,
    transitionDuration,
    shouldCloseOnEscape,
    offset: offsetValue,
    shouldCloseOnOutsidePress
  } = mergeDefaults(options, {
    autoFocus: true,
    arrowPadding: 0,
    placement: 'bottom',
    offset: POPOVER_OFFSET,
    shouldRestoreFocus: true,
    shouldCloseOnEscape: true,
    shouldCloseOnOutsidePress: true,
    containerPadding: POPOVER_CONTAINER_PADDING,
    transitionDuration: POPOVER_TRANSITION_DURATION,
    elementType: (options.as ?? DEFAULT_POPOVER_TAG) as T
  });

  const { isOpen, close } = state;

  const arrowState: LocalStateResult<HTMLDivElement | null> = useLocalState<HTMLDivElement | null>(
    null
  );

  const anchorSizeState: LocalStateResult<{ width: number; height: number } | null> =
    useLocalState<{ width: number; height: number } | null>(null);

  const arrowRef = useCallback(
    (node: HTMLDivElement | null): void => arrowState.set(node),
    [arrowState.set]
  );

  const middleware: Middleware[] = useMemo(
    (): Middleware[] => [
      hide(),
      offset(offsetValue),
      flip({ padding: containerPadding }),
      shift({ padding: containerPadding }),
      arrow({ element: arrowState.value, padding: arrowPadding })
    ],
    [offsetValue, containerPadding, arrowPadding, arrowState.value]
  );

  const reference: Element | null = anchorRef?.current ?? triggerRef?.current ?? null;

  const {
    refs,
    elements,
    isPositioned,
    floatingStyles,
    middlewareData,
    placement: finalPlacement
  } = usePopper({
    reference,
    placement,
    middleware,
    open: isOpen,
    transform: false,
    whileElementsMounted: autoUpdate
  });

  const dismiss: UseDismissReturn = useDismiss({
    open: isOpen,
    escapeKey: shouldCloseOnEscape,
    outsidePress: (event: MouseEvent): boolean =>
      shouldCloseOnOutsidePress && !nodeContains(triggerRef?.current, event.target as Node | null),
    onOpenChange: (open: boolean): void => {
      if (!open) {
        close();
      }
    }
  });

  const role: UseRoleReturn = useRole({
    open: isOpen,
    role: 'dialog'
  });

  const { getFloatingProps } = useInteractions([dismiss, role]);

  const { isMounted, status } = useTransitionStatus({
    duration: transitionDuration,
    open: isOpen && isPositioned
  });

  const isEntering: boolean = isOpen && status !== 'open';
  const isExiting: boolean = !isOpen && isMounted;

  useEffect((): void => {
    if (!isOpen || !reference) {
      return;
    }

    const { width, height } = reference.getBoundingClientRect();

    if (anchorSizeState.value?.width !== width || anchorSizeState.value?.height !== height) {
      anchorSizeState.set({ width, height });
    }
  }, [isOpen, reference, anchorSizeState]);

  const floating: HTMLElement | null = elements.floating;
  const wasOpen: RefObject<boolean> = useRef<boolean>(false);

  useEffect((): void => {
    if (isOpen && isPositioned && floating && !wasOpen.current) {
      wasOpen.current = true;

      if (autoFocus && !nodeContains(floating, getOwnerDocument(floating).activeElement)) {
        focusWithoutScrolling(
          floating.querySelector<HTMLElement>(
            'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          ) ?? floating
        );
      }
    }

    if (!isOpen && wasOpen.current) {
      wasOpen.current = false;

      const active: Element | null = getOwnerDocument(floating).activeElement;
      const trigger = triggerRef?.current as HTMLElement | null | undefined;

      if (shouldRestoreFocus && trigger && nodeContains(floating, active)) {
        focusWithoutScrolling(trigger);
      }
    }
  }, [isOpen, isPositioned, floating, autoFocus, shouldRestoreFocus, triggerRef]);

  const { x: arrowX, y: arrowY } = (middlewareData?.arrow ?? {}) as { x?: number; y?: number };

  const isReferenceHidden: boolean = Boolean(
    (middlewareData?.hide as { referenceHidden?: boolean } | undefined)?.referenceHidden
  );

  const [side = 'bottom', alignment] = finalPlacement.split('-');
  const isVertical: boolean = side === 'top' || side === 'bottom';

  const alignedEdge: string =
    alignment === 'start'
      ? isVertical
        ? 'left'
        : 'top'
      : alignment === 'end'
        ? isVertical
          ? 'right'
          : 'bottom'
        : 'center';

  const transformOrigin: string = isVertical
    ? `${arrowX == null ? alignedEdge : `${arrowX}px`} ${side === 'top' ? 'bottom' : 'top'}`
    : `${side === 'left' ? 'right' : 'left'} ${arrowY == null ? alignedEdge : `${arrowY}px`}`;

  const cssVariables = {
    '--sprocket-popover-transform-origin': transformOrigin,
    '--sprocket-popover-trigger-width': anchorSizeState.value
      ? `${anchorSizeState.value.width}px`
      : undefined,
    '--sprocket-popover-trigger-height': anchorSizeState.value
      ? `${anchorSizeState.value.height}px`
      : undefined
  } as CSSProperties;

  const sprocketState: string[] = [
    isOpen && 'open',
    isEntering && 'entering',
    isExiting && 'exiting'
  ].filter(Boolean) as string[];

  const contentProps: Record<string, any> = mergeProps({
    tabIndex: -1,
    'data-placement': finalPlacement,
    'data-open': isOpen ? 'true' : undefined,
    'data-entering': isEntering ? 'true' : undefined,
    'data-exiting': isExiting ? 'true' : undefined,
    'data-sprocket-state': sprocketState.length > 0 ? sprocketState.join(' ') : undefined
  });

  return {
    refs,
    arrowX,
    arrowY,
    arrowRef,
    isMounted,
    isExiting,
    isEntering,
    cssVariables,
    isPositioned,
    contentProps,
    floatingStyles,
    finalPlacement,
    getFloatingProps,
    isReferenceHidden,
    elementType: elementType as T
  } satisfies UsePopoverContentReturn<T>;
}
