// oxlint-disable typescript/no-explicit-any -- Ref and props require any.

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
  useFocusable,
  useHoverGroup,
  useEventCallback,
  getInteractionModality
} from '@necto-react/hooks';
import { useMemo, useEffect } from 'react';
import { mergeProps, mergeDefaults } from '@necto/mergers';

import {
  TOOLTIP_HOVER_GROUP,
  TOOLTIP_TRIGGER_DELAY,
  TOOLTIP_TRIGGER_COOLDOWN
} from '../../constants';

import type { RefObject } from 'react';
import type { UseTooltipTriggerReturn, UseTooltipTriggerOptions } from './useTooltipTrigger.types';

/**
 * Hook for the trigger of a tooltip. It holds the tooltip's open state, with
 * its open and close delays, and handles the hover, focus and keyboard
 * interactions that show and hide it.
 *
 * @param props - Configuration options for the trigger.
 * @param ref - Ref to the trigger element.
 * @param isContentHoveredRef - Optional ref tracking whether the content is hovered.
 * @returns Props for the trigger and tooltip elements, and the open state.
 */
export function useTooltipTrigger(
  props: UseTooltipTriggerOptions,
  ref: RefObject<any>,
  isContentHoveredRef?: RefObject<boolean>
): UseTooltipTriggerReturn {
  const {
    delay,
    trigger,
    closeDelay,
    isDisabled,
    defaultOpen,
    shouldCloseOnPress,
    isOpen: controlledOpen,

    // Callbacks
    onOpenChange
  } = mergeDefaults(props, {
    trigger: 'hover',
    isDisabled: false,
    defaultOpen: false,
    shouldCloseOnPress: true,
    delay: TOOLTIP_TRIGGER_DELAY,
    closeDelay: TOOLTIP_TRIGGER_COOLDOWN
  });

  const tooltipId: string = useId();

  const { open, close, isOpen } = useHoverGroup({
    delay,
    closeDelay,
    defaultOpen,
    onOpenChange,
    isOpen: controlledOpen,
    group: TOOLTIP_HOVER_GROUP,
    cooldown: TOOLTIP_TRIGGER_COOLDOWN
  });

  const { hoverProps } = useHover({
    isDisabled,
    onHoverStart(): void {
      if (trigger !== 'focus') {
        open();
      }
    },
    onHoverEnd(): void {
      if (trigger !== 'focus' && !isContentHoveredRef?.current) {
        close();
      }
    }
  });

  const { focusableProps } = useFocusable(
    {
      isDisabled,
      onFocus(event?: { target?: EventTarget | null }): void {
        const target = event?.target as Element | null | undefined;

        const isFocusVisible: boolean =
          typeof target?.matches === 'function'
            ? target.matches(':focus-visible')
            : getInteractionModality() !== 'pointer';

        if (isFocusVisible) {
          open(true);
        }
      },
      onBlur(): void {
        close(true);
      }
    } as any,
    ref
  );

  const onPressStart = useEventCallback((): void => {
    if (shouldCloseOnPress) {
      close(true);
    }
  });

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        close(true);
      }
    };

    document.addEventListener('keydown', onKeyDown, true);

    return (): void => document.removeEventListener('keydown', onKeyDown, true);
  }, [isOpen, close]);

  const triggerProps: Record<string, any> = useMemo(
    () =>
      mergeProps(focusableProps, hoverProps, {
        'aria-describedby': isOpen ? tooltipId : undefined,
        'data-necto-hover-group': TOOLTIP_HOVER_GROUP,
        onPointerDown: onPressStart,
        onKeyDown: onPressStart
      }),
    [focusableProps, hoverProps, isOpen, tooltipId, onPressStart]
  );

  const tooltipProps: Record<string, any> = useMemo(() => ({ id: tooltipId }), [tooltipId]);

  return {
    open,
    close,
    isOpen,
    triggerProps,
    tooltipProps
  } satisfies UseTooltipTriggerReturn;
}
