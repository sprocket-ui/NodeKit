/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

'use client';

import {
  useId,
  useHover,
  useUnmount,
  useSafeArea,
  useFocusWithin,
  useEventCallback
} from '@necto-react/hooks';
import { useMemo, useRef } from 'react';
import { useLocalState } from '@necto-react/state';
import { mergeProps, mergeDefaults } from '@necto/mergers';
import { nodeContains, getOwnerDocument } from '@necto/dom';

import { POPOVER_HOVER_DELAY, POPOVER_HOVER_CLOSE_DELAY } from '../../constants';

import type { RefObject } from 'react';
import type { LocalStateResult } from '@necto-react/state';
import type { UsePopoverTriggerReturn, UsePopoverTriggerOptions } from './usePopoverTrigger.types';

/**
 * Hook for the trigger of a popover. It holds the popover's open state,
 * controlled or uncontrolled. A press popover is toggled by pressing the
 * trigger. A hover popover opens while the pointer or keyboard focus is on
 * the trigger or the content, after a delay, and stays open while the
 * pointer travels across the gap between the two.
 *
 * @param props - Configuration options for the trigger.
 * @param ref - Ref to the trigger element.
 * @returns Props for the trigger and popover elements, and the open state.
 */
export function usePopoverTrigger(
  props: UsePopoverTriggerOptions,
  ref: RefObject<Element | null>
): UsePopoverTriggerReturn {
  const {
    delay,
    trigger,
    closeDelay,
    isDisabled,
    defaultOpen,
    isOpen: controlledOpen,

    // Callbacks
    onOpenChange
  } = mergeDefaults(props, {
    trigger: 'press',
    isDisabled: false,
    defaultOpen: false,
    delay: POPOVER_HOVER_DELAY,
    closeDelay: POPOVER_HOVER_CLOSE_DELAY
  });

  const isHoverTrigger: boolean = trigger === 'hover';

  const popoverId: string = useId();

  const openState: LocalStateResult<boolean> = useLocalState<boolean>(defaultOpen);
  const isOpen: boolean = controlledOpen ?? openState.value;

  const timer: RefObject<ReturnType<typeof setTimeout> | null> = useRef<ReturnType<
    typeof setTimeout
  > | null>(null);

  const isHeldByFocus: RefObject<boolean> = useRef<boolean>(false);

  const cancelPending = useEventCallback((): void => {
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
  });

  const setOpen = useEventCallback((next: boolean): void => {
    cancelPending();

    if (next === isOpen) {
      return;
    }

    if (controlledOpen === undefined) {
      openState.set(next);
    }

    onOpenChange?.(next);
  });

  const schedule = useEventCallback((next: boolean, wait: number): void => {
    cancelPending();

    const apply = (): void => {
      if (next || !isHeldByFocus.current) {
        setOpen(next);
      }
    };

    if (wait <= 0) {
      apply();
    } else {
      timer.current = setTimeout(apply, wait);
    }
  });

  useUnmount(cancelPending);

  const getContent = (): HTMLElement | null =>
    getOwnerDocument(ref.current).getElementById(popoverId);

  const { watch: watchPointer, stop: stopWatchingPointer } = useSafeArea({
    onEnter: cancelPending,
    isDisabled: !isHoverTrigger || !isOpen,
    onLeave: (): void => schedule(false, closeDelay),
    getElements: (): Array<Element | null> => [ref.current, getContent()]
  });

  const open = useEventCallback((): void => setOpen(true));
  const toggle = useEventCallback((): void => setOpen(!isOpen));

  const close = useEventCallback((): void => {
    isHeldByFocus.current = false;
    stopWatchingPointer();
    setOpen(false);
  });

  const onClick = useEventCallback((): void => {
    if (!isDisabled) {
      setOpen(isHoverTrigger ? true : !isOpen);
    }
  });

  const { hoverProps } = useHover({
    isDisabled: isDisabled || !isHoverTrigger,
    onHoverStart: (): void => {
      stopWatchingPointer();
      schedule(true, delay);
    },
    onHoverEnd: watchPointer
  });

  const { hoverProps: contentHoverProps } = useHover({
    isDisabled: !isHoverTrigger,
    onHoverStart: (): void => {
      stopWatchingPointer();
      cancelPending();
    },
    onHoverEnd: watchPointer
  });

  const { focusWithinProps: contentFocusProps } = useFocusWithin({
    isDisabled: !isHoverTrigger,
    onFocusWithin: (): void => {
      isHeldByFocus.current = true;
      cancelPending();
    },
    onBlurWithin: (): void => {
      isHeldByFocus.current = false;
      schedule(false, closeDelay);
    }
  });

  const isContent = (target: EventTarget | null): boolean =>
    nodeContains(getContent(), target as Node | null);

  const onFocus = useEventCallback(
    (event: { target: EventTarget | null; relatedTarget: EventTarget | null }): void => {
      const isKeyboardFocus: boolean = Boolean(
        (event.target as Element | null)?.matches(':focus-visible')
      );

      if (isHoverTrigger && !isDisabled && isKeyboardFocus && !isContent(event.relatedTarget)) {
        isHeldByFocus.current = true;
        setOpen(true);
      }
    }
  );

  const onBlur = useEventCallback((event: { relatedTarget: EventTarget | null }): void => {
    if (isHoverTrigger && !isContent(event.relatedTarget)) {
      isHeldByFocus.current = false;
      schedule(false, closeDelay);
    }
  });

  const triggerProps: Record<string, any> = useMemo(
    () =>
      mergeProps(hoverProps, {
        onBlur,
        onClick,
        onFocus,
        'aria-haspopup': 'dialog',
        'aria-expanded': isOpen,
        'aria-controls': isOpen ? popoverId : undefined,
        'data-trigger': trigger,
        'data-open': isOpen ? 'true' : undefined,
        'data-disabled': isDisabled ? 'true' : undefined,
        'data-sprocket-state': [isOpen ? 'open' : 'closed', isDisabled && 'disabled']
          .filter(Boolean)
          .join(' ')
      }),
    [hoverProps, onBlur, onClick, onFocus, isOpen, popoverId, trigger, isDisabled]
  );

  const popoverProps: Record<string, any> = useMemo(
    () =>
      isHoverTrigger
        ? mergeProps(contentHoverProps, contentFocusProps, { id: popoverId })
        : { id: popoverId },
    [isHoverTrigger, contentHoverProps, contentFocusProps, popoverId]
  );

  return {
    open,
    close,
    toggle,
    isOpen,
    triggerProps,
    popoverProps
  } satisfies UsePopoverTriggerReturn;
}
