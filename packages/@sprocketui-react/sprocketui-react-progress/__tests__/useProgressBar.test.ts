/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { renderHook } from '@testing-library/react';
import { describe, expect, test } from 'vite-plus/test';
import { useProgressBar } from '@sprocketui-react/progress';

describe('Sprocket UI - useProgressBar', () => {
  test('returns default props and state', () => {
    const ref = { current: null };
    const { result } = renderHook(() => useProgressBar({}, ref));

    expect(result.current.percentage).toBe(0);
    expect(result.current.valueText).toBe('0%');
    expect(result.current.isIndeterminate).toBe(false);
    expect(result.current.isHung).toBe(false);
    expect(result.current.progressBarProps.role).toBe('progressbar');
  });

  test('computes percentage and value text from the range', () => {
    const ref = { current: null };
    const { result } = renderHook(() =>
      useProgressBar({ value: 30, minValue: 20, maxValue: 60 }, ref)
    );

    expect(result.current.percentage).toBe(0.25);
    expect(result.current.valueText).toBe('25%');
    expect((result.current.progressBarProps as any)['aria-valuenow']).toBe(30);
  });

  test('clamps the percentage between 0 and 1', () => {
    const ref = { current: null };
    const { result, rerender } = renderHook(({ value }) => useProgressBar({ value }, ref), {
      initialProps: { value: 500 }
    });

    expect(result.current.percentage).toBe(1);

    rerender({ value: -500 });

    expect(result.current.percentage).toBe(0);
  });

  test('indeterminate has no value text', () => {
    const ref = { current: null };
    const { result } = renderHook(() => useProgressBar({ isIndeterminate: true }, ref));

    expect(result.current.isIndeterminate).toBe(true);
    expect(result.current.valueText).toBeUndefined();
  });

  test('returns label props with an id for a visible label', () => {
    const ref = { current: null };
    const { result } = renderHook(() => useProgressBar({ value: 10 }, ref));

    expect(typeof result.current.labelProps?.id).toBe('string');
  });
});
