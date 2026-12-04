/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import { defu } from 'defu';
import { assert } from '@necto/assert';
import { useMemo, useEffect } from 'react';
import { mergeProps } from '@necto/mergers';
import { useAriaProps } from '@necto-react/hooks';
import { useLabel } from '@sprocketui-react/label';
import { useLocalState } from '@necto-react/state';
import { clamp, clampToPercentage } from '@necto/math';
import { HTMLElements, filterDOMProps } from '@necto/dom';

import {
  DEFAULT_FORMAT,
  DEFAULT_LOCALE,
  DEFAULT_HUNG_TIMEOUT,
  ALLOWED_EXTERNAL_PROPS
} from '../../constants';

import type { RefObject, AriaAttributes } from 'react';
import type { Percentage } from '@necto/math';
import type { LocalStateResult } from '@necto-react/state';
import type { UseProgressOptions, UseProgressReturn } from './useProgress.types';

export function useProgress(props: UseProgressOptions, ref: RefObject<any>): UseProgressReturn {
  const {
    value,
    label,
    locale,
    minValue,
    maxValue,
    hungTimeout,
    formatOptions,
    isIndeterminate,
    'aria-label': ariaLabel,
    'aria-valuetext': ariaValueText,
    'aria-labelledby': ariaLabelledBy
  } = defu(props, {
    value: 0,
    minValue: 0,
    maxValue: 100,
    locale: DEFAULT_LOCALE,
    formatOptions: DEFAULT_FORMAT,
    hungTimeout: DEFAULT_HUNG_TIMEOUT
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
  const hungState: LocalStateResult<boolean> = useLocalState(false);

  const percent: Percentage = clampToPercentage(range > 0 ? (clampedValue - minValue) / range : 0);

  useEffect(() => {
    hungState.set(false);

    if (percent >= 1 || isIndeterminate) {
      return;
    }

    const timer: ReturnType<typeof setTimeout> = setTimeout(
      (): void => hungState.set(true),
      hungTimeout
    );

    return (): void => clearTimeout(timer);
  }, [percent, isIndeterminate, hungTimeout]);

  const formatKey: string | Intl.NumberFormat =
    typeof formatOptions === 'string' || formatOptions instanceof Intl.NumberFormat
      ? formatOptions
      : JSON.stringify(formatOptions);

  const formatter: Intl.NumberFormat = useMemo((): Intl.NumberFormat => {
    if (formatOptions instanceof Intl.NumberFormat) {
      return formatOptions;
    }

    if (typeof formatOptions === 'string') {
      return new Intl.NumberFormat(locale, {
        style: formatOptions === 'percent' ? 'percent' : 'decimal'
      });
    }

    return new Intl.NumberFormat(locale, formatOptions);
  }, [formatKey, locale]);

  let valueText: string | undefined;

  if (!isIndeterminate) {
    if (formatOptions === 'fraction') {
      valueText = `${formatter.format(clampedValue - minValue)} of ${formatter.format(range)}`;
    } else {
      valueText = formatter.format(
        formatter.resolvedOptions().style === 'percent' ? percent : clampedValue
      );
    }
  }

  const isComplete: boolean = !isIndeterminate && percent >= 1;
  const sprocketState: string[] = [];

  if (isComplete) {
    sprocketState.push('complete');
  }

  if (isIndeterminate) {
    sprocketState.push('indeterminate');
  }

  if (hungState.value) {
    sprocketState.push('hung');
  }

  const ariaProps: AriaAttributes = useAriaProps({
    valueMin: minValue,
    valueMax: maxValue,
    valueCurrent: isIndeterminate ? undefined : clampedValue,
    valueText: ariaValueText ?? valueText,
    label: ariaLabel ?? (ariaLabelledBy ? undefined : label)
  });

  const additionalProps: Record<string, unknown> = {
    role: 'progressbar',
    'data-complete': isComplete ? 'true' : undefined,
    'data-hung': hungState.value ? 'true' : undefined,
    'data-indeterminate': isIndeterminate ? 'true' : undefined,
    'data-sprocket-state': sprocketState.length > 0 ? sprocketState.join(' ') : undefined
  };

  const progressProps: Record<string, any> = filterDOMProps(props, {
    allowLabelableProps: true,
    additionalAllowedProps: new Set(ALLOWED_EXTERNAL_PROPS)
  });

  return {
    labelProps,
    valueText,
    isComplete,
    percentage: percent,
    isHung: hungState.value,
    isIndeterminate: isIndeterminate ?? false,
    progressProps: mergeProps(progressProps, ariaProps, additionalProps)
  } satisfies UseProgressReturn;
}
