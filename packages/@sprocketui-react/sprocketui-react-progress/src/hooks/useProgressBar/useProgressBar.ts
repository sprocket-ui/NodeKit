/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import { defu } from 'defu';
import { assert } from '@necto/assert';
import { useEffect } from 'react';
import { mergeProps } from '@necto/mergers';
import { clamp, clampToPercentage } from '@necto/math';
import { useLocalState } from '@necto-react/state';
import { useLabel } from '@sprocketui-react/label';
import { HTMLElements, filterDOMProps } from '@necto/dom';

import { ALLOWED_EXTERNAL_PROPS, DEFAULT_HUNG_TIMEOUT } from '../../constants';

import type { RefObject } from 'react';
import type { Percentage } from '@necto/math';
import type { LocalStateResult } from '@necto-react/state';
import type { UseProgressBarOptions, UseProgressBarReturn } from './useProgressBar.types';

export function useProgressBar(
  props: UseProgressBarOptions,
  ref: RefObject<any>
): UseProgressBarReturn {
  const { value, minValue, maxValue, formatOptions, isIndeterminate, label } = defu(props, {
    value: 0,
    minValue: 0,
    maxValue: 100,
    formatOptions: new Intl.NumberFormat('en-US', {
      style: 'percent'
    })
  });

  assert(
    maxValue > minValue,
    __DEV__
      ? `[sprocket-react.progress] SPR0601: "maxValue" (${maxValue}) must be greater than "minValue" (${minValue}).`
      : '[sprocket-react.progress] SPR0601: https://sprocketui.com/docs/errors?variant=react#SPR0601'
  );

  const { labelProps } = useLabel(
    {
      elementType: HTMLElements.Span
    },
    ref
  );

  const range: number = maxValue - minValue;
  const clampedValue: number = clamp(value, minValue, maxValue);
  const hungTimeout: number = props.hungTimeout ?? DEFAULT_HUNG_TIMEOUT;
  const hungState: LocalStateResult<boolean> = useLocalState(false);

  // Out-of-range values are clamped, and an empty range reads as 0%.
  const percent: Percentage = clampToPercentage(range > 0 ? (clampedValue - minValue) / range : 0);

  useEffect(() => {
    hungState.set(false);

    if (percent >= 1 || isIndeterminate) {
      return;
    }

    // Progress that has not changed for `hungTimeout` ms is reported as hung.
    const timer: ReturnType<typeof setTimeout> = setTimeout(
      (): void => hungState.set(true),
      hungTimeout
    );

    return (): void => clearTimeout(timer);
  }, [percent, isIndeterminate, hungTimeout]);

  let valueText: string | undefined;
  if (!isIndeterminate) {
    const resolvedOptions: Intl.ResolvedNumberFormatOptions = formatOptions.resolvedOptions();

    valueText = formatOptions.format(resolvedOptions.style === 'percent' ? percent : clampedValue);
  }

  const sprocketState: string[] = [];
  if (isIndeterminate) {
    sprocketState.push('indeterminate');
  }

  if (hungState.value) {
    sprocketState.push('hung');
  }

  let additionalProps: Record<string, unknown> = {
    role: 'progressbar',
    'aria-valuemin': minValue,
    'aria-valuemax': maxValue,
    'data-hung': hungState.value ? 'true' : undefined,
    'data-indeterminate': isIndeterminate ? 'true' : undefined,
    'aria-valuenow': isIndeterminate ? undefined : clampedValue,
    'aria-valuetext': props['aria-valuetext'] ?? valueText,
    'aria-label': props['aria-label'] ?? (props['aria-labelledby'] ? undefined : label),
    'data-sprocket-state': sprocketState.length > 0 ? sprocketState.join(' ') : undefined
  };

  const progressBarProps: Record<string, any> = filterDOMProps(props, {
    allowLabelableProps: true,
    additionalAllowedProps: new Set(ALLOWED_EXTERNAL_PROPS)
  });

  return {
    labelProps,
    percentage: percent,
    valueText,
    isHung: hungState.value,
    isIndeterminate: isIndeterminate ?? false,
    progressBarProps: mergeProps(progressBarProps, additionalProps)
  } satisfies UseProgressBarReturn;
}
