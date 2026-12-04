/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import '@testing-library/jest-dom';

import { createRef } from 'react';
import { useLocalState } from '@necto-react/state';
import { page, userEvent } from 'vite-plus/test/browser';
import { act, cleanup, render, renderHook, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vite-plus/test';
import { Checkbox, CheckboxGroup, useCheckboxGroup } from '@sprocketui-react/checkbox';

import type { CheckboxGroupProps } from '@sprocketui-react/checkbox';

/** A group of three notification channels. */
function Channels(props: Omit<CheckboxGroupProps, 'children'>) {
  return (
    <CheckboxGroup aria-label="Channels" {...props}>
      <Checkbox value="email">Email</Checkbox>
      <Checkbox value="sms">SMS</Checkbox>
      <Checkbox value="push">Push</Checkbox>
    </CheckboxGroup>
  );
}

const group = (): HTMLElement => screen.getByRole('group');
const box = (name: string): HTMLInputElement => screen.getByRole('checkbox', { name });
// The native input is visually hidden, so presses go to the label around it.
const click = (name: string): Promise<void> =>
  userEvent.click(page.elementLocator(box(name).closest('label') as HTMLElement));

describe('Sprocket UI - CheckboxGroup', () => {
  beforeEach(async () => {
    await page.viewport(800, 600);
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    cleanup();
    await userEvent.unhover(page.elementLocator(document.body));
  });

  describe('rendering', () => {
    test('renders a named group containing its checkboxes', () => {
      render(<Channels />);

      expect(screen.getByRole('group', { name: 'Channels' })).toBe(group());
      expect(group().tagName).toBe('DIV');
      expect(group()).toHaveClass('__sprocket:=[checkbox-group]');
      expect(screen.getAllByRole('checkbox')).toHaveLength(3);
    });

    test('CheckboxGroup.Root is the same component', () => {
      render(
        <CheckboxGroup.Root aria-label="Channels" defaultValue={['sms']}>
          <Checkbox value="sms">SMS</Checkbox>
        </CheckboxGroup.Root>
      );

      expect(box('SMS')).toBeChecked();
    });

    test('forwards id, as, className, style, data attributes and a ref', () => {
      const ref = createRef<HTMLElement>();

      render(
        <CheckboxGroup
          ref={ref}
          as="section"
          id="channels"
          className="channels"
          style={{ color: 'red' }}
          data-testid="channels"
          aria-labelledby="heading"
          aria-describedby="help"
        >
          <Checkbox value="email">Email</Checkbox>
        </CheckboxGroup>
      );

      const element = screen.getByTestId('channels');

      expect(element.tagName).toBe('SECTION');
      expect(element).toHaveAttribute('id', 'channels');
      expect(element).toHaveAttribute('role', 'group');
      expect(element).toHaveClass('channels');
      expect(element).toHaveStyle({ color: 'rgb(255, 0, 0)' });
      expect(element).toHaveAttribute('aria-labelledby', 'heading');
      expect(element).toHaveAttribute('aria-describedby', 'help');
      expect(ref.current).toBe(element);
    });

    test('children as a function receive the selected values', async () => {
      render(
        <CheckboxGroup aria-label="Channels">
          {({ value }) => (
            <>
              <Checkbox value="email">Email</Checkbox>
              <output data-testid="count">{value.length}</output>
            </>
          )}
        </CheckboxGroup>
      );

      expect(screen.getByTestId('count')).toHaveTextContent('0');

      await click('Email');

      expect(screen.getByTestId('count')).toHaveTextContent('1');
    });
  });

  describe('selection', () => {
    test('nothing is selected by default', () => {
      render(<Channels />);

      expect(box('Email')).not.toBeChecked();
      expect(box('SMS')).not.toBeChecked();
      expect(box('Push')).not.toBeChecked();
    });

    test('defaultValue selects the matching checkboxes', () => {
      render(<Channels defaultValue={['email', 'push']} />);

      expect(box('Email')).toBeChecked();
      expect(box('SMS')).not.toBeChecked();
      expect(box('Push')).toBeChecked();
    });

    test('clicking adds and removes values, in the order they were chosen', async () => {
      const onChange = vi.fn();
      render(<Channels onChange={onChange} />);

      await click('SMS');
      expect(onChange).toHaveBeenLastCalledWith(['sms']);

      await click('Email');
      expect(onChange).toHaveBeenLastCalledWith(['sms', 'email']);

      await click('SMS');
      expect(onChange).toHaveBeenLastCalledWith(['email']);

      expect(box('Email')).toBeChecked();
      expect(box('SMS')).not.toBeChecked();
      expect(onChange).toHaveBeenCalledTimes(3);
    });

    test('controlled: follows value and waits for the parent', async () => {
      const onChange = vi.fn();
      const { rerender } = render(<Channels value={['email']} onChange={onChange} />);

      await click('SMS');

      expect(onChange).toHaveBeenLastCalledWith(['email', 'sms']);
      expect(box('SMS')).not.toBeChecked();

      rerender(<Channels value={['email', 'sms']} onChange={onChange} />);

      expect(box('SMS')).toBeChecked();
    });

    test('a checkbox still calls its own onChange', async () => {
      const onChange = vi.fn();

      render(
        <CheckboxGroup aria-label="Channels">
          <Checkbox value="email" onChange={onChange}>
            Email
          </Checkbox>
        </CheckboxGroup>
      );

      await click('Email');

      expect(onChange).toHaveBeenLastCalledWith(true);
    });

    test('ignores isSelected and defaultSelected on a checkbox in a group', () => {
      render(
        <CheckboxGroup aria-label="Channels" defaultValue={[]}>
          <Checkbox value="email" defaultSelected>
            Email
          </Checkbox>
        </CheckboxGroup>
      );

      expect(box('Email')).not.toBeChecked();
    });
  });

  describe('state passed in', () => {
    function Managed() {
      const channels = useLocalState<string[]>(['email']);

      return (
        <>
          <Channels state={channels} />
          <output data-testid="value">{channels.value.join(',')}</output>
          <button onClick={() => channels.set([])}>Clear</button>
        </>
      );
    }

    test('reads and writes the state it is given', async () => {
      render(<Managed />);

      expect(box('Email')).toBeChecked();

      await click('Push');

      expect(screen.getByTestId('value')).toHaveTextContent('email,push');

      await userEvent.click(page.getByRole('button', { name: 'Clear' }));

      expect(box('Email')).not.toBeChecked();
      expect(box('Push')).not.toBeChecked();
    });
  });

  describe('disabled, read-only, invalid and required', () => {
    test('isDisabled disables every checkbox and blocks changes', async () => {
      const onChange = vi.fn();
      render(<Channels isDisabled onChange={onChange} />);

      expect(group()).toHaveAttribute('aria-disabled', 'true');
      expect(group()).toHaveAttribute('data-disabled', 'true');
      expect(box('Email')).toBeDisabled();
      expect(box('Push')).toBeDisabled();

      await userEvent.click(page.elementLocator(box('Email').closest('label') as HTMLElement), {
        force: true
      });

      expect(onChange).not.toHaveBeenCalled();
    });

    test('a single checkbox can be disabled on its own', () => {
      render(
        <CheckboxGroup aria-label="Channels">
          <Checkbox value="email">Email</Checkbox>
          <Checkbox value="sms" isDisabled>
            SMS
          </Checkbox>
        </CheckboxGroup>
      );

      expect(box('Email')).toBeEnabled();
      expect(box('SMS')).toBeDisabled();
    });

    test('isReadOnly keeps the checkboxes focusable but blocks changes', async () => {
      const onChange = vi.fn();
      render(<Channels isReadOnly defaultValue={['email']} onChange={onChange} />);

      expect(group()).toHaveAttribute('aria-readonly', 'true');
      expect(box('Email')).toBeEnabled();

      await click('Email');
      await click('SMS');

      expect(box('Email')).toBeChecked();
      expect(box('SMS')).not.toBeChecked();
      expect(onChange).not.toHaveBeenCalled();
    });

    test('isInvalid marks the group and every checkbox as invalid', () => {
      render(<Channels isInvalid />);

      expect(group()).toHaveAttribute('aria-invalid', 'true');
      expect(group()).toHaveAttribute('data-invalid', 'true');
      expect(box('Email')).toHaveAttribute('aria-invalid', 'true');
    });

    test('isRequired asks for at least one, not every one', async () => {
      render(<Channels isRequired />);

      expect(group()).toHaveAttribute('aria-required', 'true');
      expect(box('Email')).toBeRequired();
      expect(box('SMS')).toBeRequired();

      await click('SMS');

      // One is chosen, so none of them holds the form back any more.
      expect(box('Email')).not.toBeRequired();
      expect(box('SMS')).not.toBeRequired();
    });

    test('honors the HTML-style disabled, readOnly and required props', () => {
      render(<Channels disabled readOnly required />);

      expect(group()).toHaveAttribute('aria-disabled', 'true');
      expect(group()).toHaveAttribute('aria-readonly', 'true');
      expect(group()).toHaveAttribute('aria-required', 'true');
    });
  });

  describe('focus', () => {
    test('reports focus entering and leaving the group, not moves inside it', async () => {
      const onFocus = vi.fn();
      const onBlur = vi.fn();
      const onFocusChange = vi.fn();

      render(
        <>
          <Channels onFocus={onFocus} onBlur={onBlur} onFocusChange={onFocusChange} />
          <button>Outside</button>
        </>
      );

      box('Email').focus();
      box('SMS').focus();

      expect(onFocus).toHaveBeenCalledTimes(1);
      expect(onFocusChange).toHaveBeenLastCalledWith(true);
      expect(onBlur).not.toHaveBeenCalled();

      screen.getByRole('button', { name: 'Outside' }).focus();

      expect(onBlur).toHaveBeenCalledTimes(1);
      expect(onFocusChange).toHaveBeenLastCalledWith(false);
    });
  });

  describe('forms', () => {
    function Form(props: { onSubmit: (data: FormData) => void } & Partial<CheckboxGroupProps>) {
      const { onSubmit, ...groupProps } = props;

      return (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit(new FormData(event.currentTarget));
          }}
        >
          <Channels name="channels" {...groupProps} />
          <button type="submit">Send</button>
          <button type="reset">Reset</button>
        </form>
      );
    }

    test('submits every selected value under the group name', async () => {
      const onSubmit = vi.fn();
      render(<Form defaultValue={['email']} onSubmit={onSubmit} />);

      await click('Push');
      await userEvent.click(page.getByRole('button', { name: 'Send' }));

      expect(onSubmit.mock.calls[0][0].getAll('channels')).toEqual(['email', 'push']);
    });

    test('a checkbox can submit under its own name', async () => {
      const onSubmit = vi.fn();

      render(
        <form
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit(new FormData(event.currentTarget));
          }}
        >
          <CheckboxGroup aria-label="Channels" name="channels" defaultValue={['email', 'sms']}>
            <Checkbox value="email">Email</Checkbox>
            <Checkbox value="sms" name="text">
              SMS
            </Checkbox>
          </CheckboxGroup>
          <button type="submit">Send</button>
        </form>
      );

      await userEvent.click(page.getByRole('button', { name: 'Send' }));

      expect(onSubmit.mock.calls[0][0].getAll('channels')).toEqual(['email']);
      expect(onSubmit.mock.calls[0][0].get('text')).toBe('sms');
    });

    test('blocks submission while required and empty', async () => {
      const onSubmit = vi.fn();
      render(<Form isRequired onSubmit={onSubmit} />);

      await userEvent.click(page.getByRole('button', { name: 'Send' }));
      expect(onSubmit).not.toHaveBeenCalled();

      await click('SMS');
      await userEvent.click(page.getByRole('button', { name: 'Send' }));

      expect(onSubmit).toHaveBeenCalledTimes(1);
    });

    test('returns every checkbox to its starting selection when the form is reset', async () => {
      const onChange = vi.fn();
      render(<Form defaultValue={['email', 'sms']} onChange={onChange} onSubmit={() => {}} />);

      // Change all three, so the reset has to put all three back at once.
      await click('Email');
      await click('SMS');
      await click('Push');

      expect(onChange).toHaveBeenLastCalledWith(['push']);

      await userEvent.click(page.getByRole('button', { name: 'Reset' }));

      await expect.poll(() => box('Email').checked).toBe(true);
      expect(box('SMS')).toBeChecked();
      expect(box('Push')).not.toBeChecked();
      expect([...onChange.mock.lastCall![0]].sort()).toEqual(['email', 'sms']);
    });
  });

  describe('validation message position', () => {
    test('a required group lays each unselected input over its own box', () => {
      render(
        <form data-testid="form">
          <CheckboxGroup aria-label="Channels" isRequired>
            <Checkbox value="email" aria-label="Email">
              <span
                data-testid="email-box"
                style={{ display: 'inline-block', width: 20, height: 20 }}
              />
            </Checkbox>
            <Checkbox value="sms" aria-label="SMS">
              <span
                data-testid="sms-box"
                style={{ display: 'inline-block', width: 20, height: 20 }}
              />
            </Checkbox>
          </CheckboxGroup>
        </form>
      );

      expect((screen.getByTestId('form') as HTMLFormElement).checkValidity()).toBe(false);

      for (const name of ['Email', 'SMS']) {
        const target = screen.getByTestId(`${name.toLowerCase()}-box`).getBoundingClientRect();
        const actual = box(name).getBoundingClientRect();

        expect(Math.abs(actual.left - target.left)).toBeLessThanOrEqual(0.5);
        expect(Math.abs(actual.top - target.top)).toBeLessThanOrEqual(0.5);
        expect(Math.abs(actual.width - target.width)).toBeLessThanOrEqual(0.5);
      }
    });

    test('nothing moves once one checkbox in a required group is selected', () => {
      render(
        <form data-testid="form">
          <CheckboxGroup aria-label="Channels" isRequired defaultValue={['email']}>
            <Checkbox value="email" aria-label="Email">
              <span style={{ display: 'inline-block', width: 20, height: 20 }} />
            </Checkbox>
            <Checkbox value="sms" aria-label="SMS">
              <span style={{ display: 'inline-block', width: 20, height: 20 }} />
            </Checkbox>
          </CheckboxGroup>
        </form>
      );

      expect((screen.getByTestId('form') as HTMLFormElement).checkValidity()).toBe(true);
      expect(box('SMS').getBoundingClientRect().width).toBeLessThanOrEqual(1);
    });
  });

  describe('errors', () => {
    test('SPR0703: throws when switching from controlled to uncontrolled', () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});

      const { rerender } = render(<Channels value={['email']} />);

      expect(() => rerender(<Channels value={undefined} />)).toThrow(
        '[sprocket-react.checkbox] SPR0703: CheckboxGroup changed from controlled to uncontrolled.'
      );
    });

    test('SPR0704: throws when a checkbox in a group has no value', () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});

      expect(() =>
        render(
          <CheckboxGroup aria-label="Channels">
            <Checkbox>Email</Checkbox>
          </CheckboxGroup>
        )
      ).toThrow(
        '[sprocket-react.checkbox] SPR0704: A Checkbox inside a CheckboxGroup needs a "value"'
      );
    });
  });

  describe('useCheckboxGroup', () => {
    test('returns group props and the selection functions', () => {
      const { result } = renderHook(() =>
        useCheckboxGroup({ defaultValue: ['a'], name: 'letters' })
      );

      expect(result.current.checkboxGroupProps.role).toBe('group');
      expect(result.current.value).toEqual(['a']);
      expect(result.current.name).toBe('letters');
      expect(result.current.isSelected('a')).toBe(true);
      expect(result.current.isSelected('b')).toBe(false);
    });

    test('addValue, removeValue, toggleValue and setValue change the selection', () => {
      const onChange = vi.fn();
      const { result } = renderHook(() => useCheckboxGroup({ onChange }));

      act(() => result.current.addValue('a'));
      act(() => result.current.toggleValue('b'));
      expect(result.current.value).toEqual(['a', 'b']);

      act(() => result.current.removeValue('a'));
      act(() => result.current.toggleValue('b'));
      expect(result.current.value).toEqual([]);

      act(() => result.current.setValue(['x', 'y']));
      expect(result.current.value).toEqual(['x', 'y']);
      expect(onChange).toHaveBeenLastCalledWith(['x', 'y']);
    });

    test('adding a value twice, or removing one that is absent, does nothing', () => {
      const onChange = vi.fn();
      const { result } = renderHook(() => useCheckboxGroup({ defaultValue: ['a'], onChange }));

      act(() => result.current.addValue('a'));
      act(() => result.current.removeValue('z'));

      expect(result.current.value).toEqual(['a']);
      expect(onChange).not.toHaveBeenCalled();
    });

    test('several changes in one go all take effect', () => {
      const { result } = renderHook(() => useCheckboxGroup({}));

      act(() => {
        result.current.addValue('a');
        result.current.addValue('b');
        result.current.addValue('c');
      });

      expect(result.current.value).toEqual(['a', 'b', 'c']);
    });

    test('does not change while disabled or read-only', () => {
      const onChange = vi.fn();
      const { result } = renderHook(() => useCheckboxGroup({ isReadOnly: true, onChange }));

      act(() => result.current.addValue('a'));
      act(() => result.current.setValue(['a']));

      expect(result.current.value).toEqual([]);
      expect(onChange).not.toHaveBeenCalled();
    });
  });
});
