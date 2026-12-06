/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import '@testing-library/jest-dom';

import { useRef } from 'react';
import { useLocalState } from '@necto-react/state';
import { useCheckbox } from '@sprocketui-react/checkbox';
import { page, userEvent } from 'vite-plus/test/browser';
import { act, cleanup, render, renderHook, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vite-plus/test';

import type { UseCheckboxOptions } from '@sprocketui-react/checkbox';

/**
 * The smallest checkbox that can be built from the hook: a label wrapping the
 * native input and some text.
 */
function Harness(props: UseCheckboxOptions & { text?: string }) {
  const { text = 'Accept', ...options } = props;
  const inputRef = useRef<HTMLInputElement>(null);
  const { labelProps, inputProps } = useCheckbox(options, inputRef);

  return (
    <label {...labelProps} data-testid="label" style={{ display: 'inline-block', padding: 8 }}>
      <input {...inputProps} ref={inputRef} />
      {text}
    </label>
  );
}

const input = (): HTMLInputElement => screen.getByRole('checkbox');
const label = (): HTMLElement => screen.getByTestId('label');

/**
 * Moves keyboard focus to the checkbox. Safari only tabs to checkboxes with
 * Option held, unless full keyboard access is switched on in the system.
 */
async function tabToCheckbox(): Promise<void> {
  if (document.activeElement === input()) {
    return;
  }

  await userEvent.keyboard('{Tab}');

  if (document.activeElement !== input()) {
    await userEvent.keyboard('{Alt>}{Tab}{/Alt}');
  }

  expect(input()).toHaveFocus();
}

describe('Sprocket UI - useCheckbox', () => {
  beforeEach(async () => {
    await page.viewport(800, 600);
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    cleanup();
    await userEvent.unhover(page.elementLocator(document.body));
  });

  describe('props', () => {
    test('returns a native checkbox input that is unselected by default', () => {
      render(<Harness />);

      expect(input()).toHaveAttribute('type', 'checkbox');
      expect(input()).not.toBeChecked();
      expect(input()).toBeEnabled();
    });

    test('is named by the label text', () => {
      render(<Harness text="Remember me" />);

      expect(screen.getByRole('checkbox', { name: 'Remember me' })).toBeInTheDocument();
    });

    test('forwards id, name, value and form to the input', () => {
      render(<Harness id="terms" name="terms" value="yes" form="signup" />);

      expect(input()).toHaveAttribute('id', 'terms');
      expect(input()).toHaveAttribute('name', 'terms');
      expect(input()).toHaveAttribute('value', 'yes');
      expect(input()).toHaveAttribute('form', 'signup');
    });

    test('forwards ARIA labelling and description attributes', () => {
      render(
        <Harness
          aria-label="Select row"
          aria-labelledby="heading"
          aria-describedby="help"
          aria-errormessage="error"
        />
      );

      expect(input()).toHaveAttribute('aria-label', 'Select row');
      expect(input()).toHaveAttribute('aria-labelledby', 'heading');
      expect(input()).toHaveAttribute('aria-describedby', 'help');
      expect(input()).toHaveAttribute('aria-errormessage', 'error');
    });

    test('respects defaultSelected', () => {
      render(<Harness defaultSelected />);

      expect(input()).toBeChecked();
      expect(label()).toHaveAttribute('data-selected', 'true');
    });

    test('returns its state alongside the props', () => {
      const ref = { current: null };
      const { result } = renderHook(() =>
        useCheckbox({ defaultSelected: true, isRequired: true, isInvalid: true }, ref)
      );

      expect(result.current).toMatchObject({
        isSelected: true,
        isIndeterminate: false,
        isPressed: false,
        isHovered: false,
        isDisabled: false,
        isReadOnly: false,
        isRequired: true,
        isInvalid: true
      });
      expect(typeof result.current.toggle).toBe('function');
      expect(typeof result.current.setSelected).toBe('function');
    });
  });

  describe('selection', () => {
    test('toggles when the input is clicked', async () => {
      const onChange = vi.fn();
      render(<Harness onChange={onChange} />);

      await userEvent.click(page.elementLocator(input()));

      expect(input()).toBeChecked();
      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenLastCalledWith(true);
    });

    test('toggles when the label text is clicked, exactly once', async () => {
      const onChange = vi.fn();
      render(<Harness onChange={onChange} />);

      await userEvent.click(page.elementLocator(label()), { position: { x: 60, y: 14 } });

      expect(input()).toBeChecked();
      expect(onChange).toHaveBeenCalledTimes(1);

      await userEvent.click(page.elementLocator(label()), { position: { x: 60, y: 14 } });

      expect(input()).not.toBeChecked();
      expect(onChange).toHaveBeenCalledTimes(2);
      expect(onChange).toHaveBeenLastCalledWith(false);
    });

    test('toggles with the Space key', async () => {
      const onChange = vi.fn();
      render(<Harness onChange={onChange} />);

      await tabToCheckbox();

      await userEvent.keyboard(' ');

      expect(input()).toBeChecked();
      expect(onChange).toHaveBeenLastCalledWith(true);
    });

    test('does not toggle with the Enter key', async () => {
      const onChange = vi.fn();
      render(<Harness onChange={onChange} />);

      await tabToCheckbox();
      await userEvent.keyboard('{Enter}');

      expect(input()).not.toBeChecked();
      expect(onChange).not.toHaveBeenCalled();
    });

    test('controlled: stays as the prop says until the parent updates it', async () => {
      const onChange = vi.fn();
      const { rerender } = render(<Harness isSelected={false} onChange={onChange} />);

      await userEvent.click(page.elementLocator(input()));

      expect(onChange).toHaveBeenLastCalledWith(true);
      expect(input()).not.toBeChecked();

      rerender(<Harness isSelected onChange={onChange} />);

      expect(input()).toBeChecked();
    });
  });

  describe('state functions', () => {
    const ref = { current: null };

    test('toggle flips the selection and calls onChange', () => {
      const onChange = vi.fn();
      const { result } = renderHook(() => useCheckbox({ onChange }, ref));

      act(() => result.current.toggle());

      expect(result.current.isSelected).toBe(true);
      expect(onChange).toHaveBeenLastCalledWith(true);

      act(() => result.current.toggle());

      expect(result.current.isSelected).toBe(false);
      expect(onChange).toHaveBeenLastCalledWith(false);
      expect(onChange).toHaveBeenCalledTimes(2);
    });

    test('setSelected sets an explicit value', () => {
      const { result } = renderHook(() => useCheckbox({}, ref));

      act(() => result.current.setSelected(true));

      expect(result.current.isSelected).toBe(true);
    });

    test('setSelected does not call onChange when the value is unchanged', () => {
      const onChange = vi.fn();
      const { result } = renderHook(() => useCheckbox({ defaultSelected: true, onChange }, ref));

      act(() => result.current.setSelected(true));

      expect(onChange).not.toHaveBeenCalled();
    });

    test('controlled: reports the change and waits for the prop', () => {
      const onChange = vi.fn();
      const { result, rerender } = renderHook(
        ({ isSelected }) => useCheckbox({ isSelected, onChange }, ref),
        { initialProps: { isSelected: false } }
      );

      act(() => result.current.toggle());

      expect(onChange).toHaveBeenLastCalledWith(true);
      expect(result.current.isSelected).toBe(false);

      rerender({ isSelected: true });

      expect(result.current.isSelected).toBe(true);
    });

    test.each([
      ['read-only', { isReadOnly: true }],
      ['disabled', { isDisabled: true }]
    ])('does not change while %s', (_, options) => {
      const onChange = vi.fn();
      const { result } = renderHook(() => useCheckbox({ ...options, onChange }, ref));

      act(() => result.current.toggle());
      act(() => result.current.setSelected(true));

      expect(result.current.isSelected).toBe(false);
      expect(onChange).not.toHaveBeenCalled();
    });
  });

  describe('state passed in', () => {
    const ref = { current: null };

    test('reads the selection from the state', () => {
      const state = { value: true, set: vi.fn() };
      const { result } = renderHook(() => useCheckbox({}, ref, state));

      expect(result.current.isSelected).toBe(true);
      expect(result.current.inputProps.checked).toBe(true);
    });

    test('takes precedence over isSelected and defaultSelected', () => {
      const state = { value: false, set: vi.fn() };
      const { result } = renderHook(() =>
        useCheckbox({ isSelected: true, defaultSelected: true }, ref, state)
      );

      expect(result.current.isSelected).toBe(false);
    });

    test('sends changes to the state and still calls onChange', () => {
      const onChange = vi.fn();
      const state = { value: false, set: vi.fn() };
      const { result } = renderHook(() => useCheckbox({ onChange }, ref, state));

      act(() => result.current.toggle());

      expect(state.set).toHaveBeenCalledTimes(1);
      expect(state.set).toHaveBeenLastCalledWith(true);
      expect(onChange).toHaveBeenLastCalledWith(true);
      // The state owns the value, so nothing changes until it does.
      expect(result.current.isSelected).toBe(false);
    });

    test('follows the state when it changes', () => {
      const set = vi.fn();
      const { result, rerender } = renderHook(
        ({ isSelected }) => useCheckbox({}, ref, { value: isSelected, set }),
        { initialProps: { isSelected: false } }
      );

      rerender({ isSelected: true });

      expect(result.current.isSelected).toBe(true);
    });

    test('does not send changes while disabled or read-only', () => {
      const state = { value: false, set: vi.fn() };
      const { result } = renderHook(() => useCheckbox({ isReadOnly: true }, ref, state));

      act(() => result.current.toggle());

      expect(state.set).not.toHaveBeenCalled();
    });

    test('accepts a necto state as it is', () => {
      const { result } = renderHook(() => {
        const state = useLocalState(false);

        return useCheckbox({}, ref, state);
      });

      act(() => result.current.toggle());

      expect(result.current.isSelected).toBe(true);
    });

    test('a click on the input goes through the state', async () => {
      const state = { value: false, set: vi.fn() };

      function Controlled() {
        const inputRef = useRef<HTMLInputElement>(null);
        const { labelProps, inputProps } = useCheckbox({}, inputRef, state);

        return (
          <label {...labelProps}>
            <input {...inputProps} ref={inputRef} />
            Accept
          </label>
        );
      }

      render(<Controlled />);

      await userEvent.click(page.elementLocator(input()));

      expect(state.set).toHaveBeenLastCalledWith(true);
      expect(input()).not.toBeChecked();
    });
  });

  describe('errors', () => {
    const ref = { current: null };

    test('SPR0701: throws when switching from controlled to uncontrolled', () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});

      const { rerender } = renderHook(
        ({ isSelected }: { isSelected?: boolean }) => useCheckbox({ isSelected }, ref),
        { initialProps: { isSelected: true } as { isSelected?: boolean } }
      );

      expect(() => rerender({ isSelected: undefined })).toThrow(
        '[sprocket-react.checkbox] SPR0701: Checkbox changed from controlled to uncontrolled.'
      );
    });

    test('SPR0701: throws when switching from uncontrolled to controlled', () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});

      const { rerender } = renderHook(
        ({ isSelected }: { isSelected?: boolean }) => useCheckbox({ isSelected }, ref),
        { initialProps: {} as { isSelected?: boolean } }
      );

      expect(() => rerender({ isSelected: false })).toThrow(
        '[sprocket-react.checkbox] SPR0701: Checkbox changed from uncontrolled to controlled.'
      );
    });
  });

  describe('disabled, read-only, required and invalid', () => {
    test('isDisabled disables the input and blocks changes', async () => {
      const onChange = vi.fn();
      render(<Harness isDisabled onChange={onChange} />);

      expect(input()).toBeDisabled();
      expect(label()).toHaveAttribute('data-disabled', 'true');

      await userEvent.click(page.elementLocator(label()), { force: true });

      expect(input()).not.toBeChecked();
      expect(onChange).not.toHaveBeenCalled();
    });

    test('honors the HTML-style disabled, required and readOnly props', () => {
      render(<Harness disabled required readOnly />);

      expect(input()).toBeDisabled();
      expect(input()).toBeRequired();
      expect(input()).toHaveAttribute('aria-readonly', 'true');
    });

    test('the is-prefixed props take precedence over the HTML-style ones', () => {
      render(<Harness disabled isDisabled={false} required isRequired={false} />);

      expect(input()).toBeEnabled();
      expect(input()).not.toBeRequired();
    });

    test('isReadOnly keeps the input focusable but blocks changes', async () => {
      const onChange = vi.fn();
      render(<Harness isReadOnly defaultSelected onChange={onChange} />);

      expect(input()).toBeEnabled();
      expect(input()).toHaveAttribute('aria-readonly', 'true');
      expect(label()).toHaveAttribute('data-readonly', 'true');

      // Neither a click nor the keyboard changes it.
      await userEvent.click(page.elementLocator(input()));
      expect(input()).toBeChecked();

      // Safari does not focus a checkbox on click, so it is focused directly.
      input().focus();
      await userEvent.keyboard(' ');

      expect(input()).toBeChecked();
      expect(input()).toHaveFocus();
      expect(onChange).not.toHaveBeenCalled();
    });

    test('isRequired makes the input required', () => {
      render(<Harness isRequired />);

      expect(input()).toBeRequired();
      expect(label()).toHaveAttribute('data-required', 'true');
    });

    test('isInvalid marks the input as invalid', () => {
      render(<Harness isInvalid />);

      expect(input()).toHaveAttribute('aria-invalid', 'true');
      expect(label()).toHaveAttribute('data-invalid', 'true');
    });
  });

  describe('indeterminate', () => {
    test('sets the indeterminate property and reads as mixed', () => {
      render(<Harness isIndeterminate />);

      expect(input().indeterminate).toBe(true);
      expect(input()).toBePartiallyChecked();
      expect(label()).toHaveAttribute('data-indeterminate', 'true');
    });

    test('clears the property when isIndeterminate is removed', () => {
      const { rerender } = render(<Harness isIndeterminate />);

      rerender(<Harness />);

      expect(input().indeterminate).toBe(false);
      expect(label()).not.toHaveAttribute('data-indeterminate');
    });

    test('is independent of the selection', async () => {
      const onChange = vi.fn();
      render(<Harness isIndeterminate onChange={onChange} />);

      await userEvent.click(page.elementLocator(input()));

      expect(onChange).toHaveBeenLastCalledWith(true);
      // Still indeterminate until the caller says otherwise.
      expect(input().indeterminate).toBe(true);
    });
  });

  describe('interaction states', () => {
    test('reports hover on the label', async () => {
      render(<Harness />);

      await userEvent.hover(page.elementLocator(label()));
      await expect.poll(() => label().getAttribute('data-hover')).toBe('true');

      await userEvent.unhover(page.elementLocator(label()));
      await expect.poll(() => label().getAttribute('data-hover')).toBeNull();
    });

    test('does not report hover while disabled', async () => {
      render(<Harness isDisabled />);

      await userEvent.hover(page.elementLocator(label()), { force: true });

      expect(label()).not.toHaveAttribute('data-hover');
    });

    test('reports focus and focus-visible from the keyboard', async () => {
      render(<Harness />);

      await tabToCheckbox();

      await expect.poll(() => label().getAttribute('data-focus')).toBe('true');
      expect(label()).toHaveAttribute('data-focus-visible', 'true');

      await userEvent.keyboard('{Tab}');

      await expect.poll(() => label().getAttribute('data-focus')).toBeNull();
    });

    test('reports pressed while Space is held', async () => {
      render(<Harness />);

      await tabToCheckbox();
      await userEvent.keyboard('{Space>}');

      await expect.poll(() => label().getAttribute('data-pressed')).toBe('true');

      await userEvent.keyboard('{/Space}');

      await expect.poll(() => label().getAttribute('data-pressed')).toBeNull();
    });

    test('lists every active state in data-sprocket-state', async () => {
      render(<Harness defaultSelected isRequired isInvalid />);

      const states = label().getAttribute('data-sprocket-state')?.split(' ');

      expect(states).toEqual(expect.arrayContaining(['selected', 'required', 'invalid']));
      expect(states).not.toContain('disabled');
    });

    test('has no data-sprocket-state when nothing is active', () => {
      render(<Harness />);

      expect(label()).not.toHaveAttribute('data-sprocket-state');
    });

    test('calls onFocus and onBlur', async () => {
      const onFocus = vi.fn();
      const onBlur = vi.fn();
      render(<Harness onFocus={onFocus} onBlur={onBlur} />);

      await tabToCheckbox();
      expect(onFocus).toHaveBeenCalledTimes(1);

      await userEvent.keyboard('{Tab}');
      expect(onBlur).toHaveBeenCalledTimes(1);
    });
  });

  describe('forms', () => {
    function Form(props: UseCheckboxOptions & { onSubmit: (data: FormData) => void }) {
      const { onSubmit, ...options } = props;

      return (
        <form
          data-testid="form"
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit(new FormData(event.currentTarget));
          }}
        >
          <Harness {...options} />
          <button type="submit">Send</button>
          <button type="reset">Reset</button>
        </form>
      );
    }

    test('submits its value when selected', async () => {
      const onSubmit = vi.fn();
      render(<Form name="newsletter" value="yes" defaultSelected onSubmit={onSubmit} />);

      await userEvent.click(page.getByRole('button', { name: 'Send' }));

      expect(onSubmit.mock.calls[0][0].get('newsletter')).toBe('yes');
    });

    test('submits nothing when unselected', async () => {
      const onSubmit = vi.fn();
      render(<Form name="newsletter" value="yes" onSubmit={onSubmit} />);

      await userEvent.click(page.getByRole('button', { name: 'Send' }));

      expect(onSubmit.mock.calls[0][0].has('newsletter')).toBe(false);
    });

    test('blocks submission while required and unselected', async () => {
      const onSubmit = vi.fn();
      render(<Form name="terms" isRequired onSubmit={onSubmit} />);

      await userEvent.click(page.getByRole('button', { name: 'Send' }));
      expect(onSubmit).not.toHaveBeenCalled();

      await userEvent.click(page.elementLocator(input()));
      await userEvent.click(page.getByRole('button', { name: 'Send' }));

      expect(onSubmit).toHaveBeenCalledTimes(1);
    });

    test('returns to its starting selection when the form is reset', async () => {
      const onChange = vi.fn();
      render(<Form name="terms" defaultSelected onChange={onChange} onSubmit={() => {}} />);

      await userEvent.click(page.elementLocator(input()));
      expect(input()).not.toBeChecked();

      await userEvent.click(page.getByRole('button', { name: 'Reset' }));

      await expect.poll(() => input().checked).toBe(true);
      expect(onChange).toHaveBeenLastCalledWith(true);
    });
  });
});
