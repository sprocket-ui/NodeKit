// oxlint-disable typescript/no-explicit-any -- Ref and props require any.

/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

'use client';

import { mergeProps } from '@necto/mergers';
import { useHover, useFocusable, useId, getInteractionModality } from '@necto-react/hooks';
import { useCallback, useEffect, useMemo } from 'react';

import type { RefObject } from 'react';
import type { TooltipState } from '../../types';
import type { UseTooltipTriggerOptions, UseTooltipTriggerReturn } from './useTooltipTrigger.types';

/**
 * Hook for the TooltipTrigger component.
 * Handles hover, focus, and keyboard interactions for showing/hiding the tooltip.
 *
 * @param options - Configuration options for the trigger.
 * @param state - The tooltip open/close state.
 * @param ref - Ref to the trigger element.
 * @param isContentHoveredRef - Optional ref tracking content hover state.
 * @returns Props for the trigger element and tooltip element.
 */
export function useTooltipTrigger(
  options: UseTooltipTriggerOptions,
  state: TooltipState,
  ref: RefObject<any>,
  isContentHoveredRef?: RefObject<boolean>
): UseTooltipTriggerReturn {
  const { isDisabled = false, trigger = 'hover', shouldCloseOnPress = true } = options;

  const tooltipId: string = useId();

  const { hoverProps } = useHover({
    isDisabled,
    onHoverStart() {
      if (trigger === 'focus') {
        return;
      }

      state.open();
    },
    onHoverEnd() {
      if (trigger === 'focus') {
        return;
      }

      if (isContentHoveredRef?.current) {
        return;
      }
      state.close();
    }
  });

  const { focusableProps } = useFocusable(
    {
      isDisabled,
      onFocus(event?: { target?: EventTarget | null }) {
        // Only keyboard-style focus opens the tooltip. The browser's own
        // :focus-visible state is used so this does not depend on global
        // modality listeners having been installed by another component.
        const target = event?.target as Element | null | undefined;
        const isFocusVisible: boolean =
          typeof target?.matches === 'function'
            ? target.matches(':focus-visible')
            : getInteractionModality() !== 'pointer';

        if (isFocusVisible) {
          state.open(true);
        }
      },
      onBlur() {
        state.close(true);
      }
    } as any,
    ref
  );

  const onPressStart = useCallback((): void => {
    if (!shouldCloseOnPress) return;
    state.close(true);
  }, [shouldCloseOnPress, state]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent): void => {
      if (e.key === 'Escape' && state.isOpen) {
        e.stopPropagation();
        state.close(true);
      }
    };

    if (state.isOpen) {
      document.addEventListener('keydown', onKeyDown, true);
      return (): void => document.removeEventListener('keydown', onKeyDown, true);
    }
  }, [state]);

  const triggerProps = useMemo(
    () =>
      mergeProps(focusableProps, hoverProps, {
        'aria-describedby': state.isOpen ? tooltipId : undefined,
        onPointerDown: onPressStart,
        onKeyDown: onPressStart
      }),
    [focusableProps, hoverProps, state.isOpen, tooltipId, onPressStart]
  );

  const tooltipProps = useMemo(() => ({ id: tooltipId }), [tooltipId]);

  return useMemo(
    () => ({
      triggerProps,
      tooltipProps
    }),
    [triggerProps, tooltipProps]
  );
}
