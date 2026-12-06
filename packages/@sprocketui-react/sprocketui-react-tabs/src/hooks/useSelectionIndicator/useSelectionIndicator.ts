/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

'use client';

import { toPx } from '@necto/dom';
import { useEffect, useCallback } from 'react';
import { useLocalState } from '@necto-react/state';
import { useResizeObserver, useIsomorphicLayoutEffect } from '@necto-react/hooks';

import type {
  SelectionIndicatorMetrics,
  UseSelectionIndicatorOptions,
  UseSelectionIndicatorReturn
} from './useSelectionIndicator.types';
import type { CSSProperties } from 'react';
import type { LocalStateResult } from '@necto-react/state';

export function useSelectionIndicator(
  options: UseSelectionIndicatorOptions
): UseSelectionIndicatorReturn {
  const { state, tabListRef } = options;

  const isSelected: boolean = state.selectedValue != null;
  const metricsState: LocalStateResult<SelectionIndicatorMetrics | null> =
    useLocalState<SelectionIndicatorMetrics | null>(null);

  const measure: () => void = useCallback((): void => {
    const container: HTMLElement | null = tabListRef.current;

    if (!container || state.selectedValue == null) {
      metricsState.set(null);
      return;
    }

    const tabElement: Element | null = container.querySelector(
      `[data-value="${CSS.escape(String(state.selectedValue))}"]`
    );

    if (!tabElement) {
      metricsState.set(null);
      return;
    }

    const tabRect: DOMRect = tabElement.getBoundingClientRect();
    const containerRect: DOMRect = container.getBoundingClientRect();

    metricsState.set({
      x: tabRect.left - containerRect.left,
      y: tabRect.top - containerRect.top,
      width: tabRect.width,
      height: tabRect.height
    });
  }, [tabListRef, state.selectedValue]);

  useIsomorphicLayoutEffect((): void => measure(), [measure]);

  const containerState: LocalStateResult<HTMLElement | null> = useLocalState<HTMLElement | null>(
    null
  );

  useEffect((): void => {
    containerState.set(tabListRef.current);
    measure();
  }, [tabListRef, measure]);

  useResizeObserver(containerState.value, measure);

  const indicatorStyle: CSSProperties = metricsState.value
    ? ({
        '--sprocket-selection-indicator-x': toPx(metricsState.value.x),
        '--sprocket-selection-indicator-y': toPx(metricsState.value.y),
        '--sprocket-selection-indicator-width': toPx(metricsState.value.width),
        '--sprocket-selection-indicator-height': toPx(metricsState.value.height)
      } as CSSProperties)
    : {};

  const selectionIndicatorProps: Record<string, any> = {
    'data-selected': isSelected ? 'true' : undefined,
    'data-sprocket-state': isSelected ? 'selected' : undefined
  };

  return {
    isSelected,
    metrics: metricsState.value,
    indicatorStyle,
    selectionIndicatorProps
  };
}
