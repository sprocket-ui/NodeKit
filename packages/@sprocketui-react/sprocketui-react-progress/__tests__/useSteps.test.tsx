/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { act, renderHook } from '@testing-library/react';
import { describe, expect, test, vi } from 'vite-plus/test';
import { useSteps, useStepsItem } from '@sprocketui-react/progress';

describe('Sprocket UI - useSteps', () => {
  test('returns default props and state', () => {
    const { result } = renderHook(() => useSteps({}));

    expect(result.current.value).toBe(0);
    expect(result.current.count).toBeUndefined();
    expect(result.current.isComplete).toBe(false);
    expect(result.current.orientation).toBe('horizontal');
    expect(result.current.stepsProps['data-orientation']).toBe('horizontal');
  });

  test('returns the completed label, with "Completed" as the default', () => {
    const { result, rerender } = renderHook(({ label }) => useSteps({ completedLabel: label }), {
      initialProps: { label: undefined as string | undefined }
    });

    expect(result.current.completedLabel).toBe('Completed');

    rerender({ label: 'Done' });
    expect(result.current.completedLabel).toBe('Done');

    rerender({ label: '' });
    expect(result.current.completedLabel).toBe('');
  });

  test('forwards the id and ARIA labelling', () => {
    const { result } = renderHook(() =>
      useSteps({ id: 'steps', 'aria-label': 'Checkout', 'aria-describedby': 'hint' })
    );

    expect(result.current.stepsProps.id).toBe('steps');
    expect(result.current.stepsProps['aria-label']).toBe('Checkout');
    expect(result.current.stepsProps['aria-describedby']).toBe('hint');
  });

  test('next and previous move one step and report the change', () => {
    const onChange = vi.fn();
    const { result } = renderHook(() => useSteps({ count: 3, defaultValue: 1, onChange }));

    act(() => result.current.next());

    expect(result.current.value).toBe(2);
    expect(onChange).toHaveBeenLastCalledWith(2);

    act(() => result.current.previous());
    act(() => result.current.previous());

    expect(result.current.value).toBe(0);
    expect(onChange).toHaveBeenCalledTimes(3);
  });

  test('stops at the first step and at the number of steps', () => {
    const onChange = vi.fn();
    const { result } = renderHook(() => useSteps({ count: 2, onChange }));

    act(() => result.current.previous());

    expect(result.current.value).toBe(0);
    expect(onChange).not.toHaveBeenCalled();

    act(() => result.current.setValue(10));

    expect(result.current.value).toBe(2);
    expect(result.current.isComplete).toBe(true);
    expect(result.current.stepsProps['data-sprocket-state']).toBe('complete');

    act(() => result.current.next());

    expect(onChange).toHaveBeenCalledTimes(1);
  });

  test('moves two steps when next is called twice in one update', () => {
    const { result } = renderHook(() => useSteps({ count: 5 }));

    act(() => {
      result.current.next();
      result.current.next();
    });

    expect(result.current.value).toBe(2);
  });

  test('has no upper limit while the number of steps is unknown', () => {
    const { result } = renderHook(() => useSteps({}));

    act(() => result.current.setValue(40));

    expect(result.current.value).toBe(40);
    expect(result.current.isComplete).toBe(false);
  });

  test('a controlled value reports changes without changing itself', () => {
    const onChange = vi.fn();
    const { result } = renderHook(() => useSteps({ count: 3, value: 1, onChange }));

    act(() => result.current.next());

    expect(onChange).toHaveBeenCalledWith(2);
    expect(result.current.value).toBe(1);
  });

  test('reads and writes an external state', () => {
    const set = vi.fn();
    const { result } = renderHook(() => useSteps({ count: 3 }, { value: 1, set }));

    expect(result.current.value).toBe(1);

    act(() => result.current.next());

    expect(set).toHaveBeenCalledWith(2);
  });

  test('drops the fraction from a value it is given', () => {
    const { result } = renderHook(() => useSteps({ count: 5 }));

    act(() => result.current.setValue(2.9));

    expect(result.current.value).toBe(2);
  });
});

describe('Sprocket UI - useStepsItem', () => {
  const state = { value: 1, count: 3, orientation: 'vertical' } as const;

  test('describes a step before the current one', () => {
    const { result } = renderHook(() => useStepsItem({ index: 0 }, state));

    expect(result.current.status).toBe('complete');
    expect(result.current.isComplete).toBe(true);
    expect(result.current.isFirst).toBe(true);
    expect(result.current.isLast).toBe(false);
    expect(result.current.itemProps['aria-current']).toBeUndefined();
    expect(result.current.itemProps['data-sprocket-state']).toBe('complete');
  });

  test('describes the current step', () => {
    const { result } = renderHook(() => useStepsItem({ index: 1, id: 'shipping' }, state));

    expect(result.current.status).toBe('current');
    expect(result.current.isCurrent).toBe(true);
    expect(result.current.itemProps.id).toBe('shipping');
    expect(result.current.itemProps['aria-current']).toBe('step');
    expect(result.current.itemProps['data-orientation']).toBe('vertical');
  });

  test('describes a step after the current one', () => {
    const { result } = renderHook(() => useStepsItem({ index: 2 }, state));

    expect(result.current.status).toBe('upcoming');
    expect(result.current.isUpcoming).toBe(true);
    expect(result.current.isLast).toBe(true);
    expect(result.current.itemProps['data-last']).toBe('true');
  });

  test('is never last while the number of steps is unknown', () => {
    const { result } = renderHook(() =>
      useStepsItem({ index: 2 }, { value: 0, count: undefined, orientation: 'horizontal' })
    );

    expect(result.current.isLast).toBe(false);
  });
});
