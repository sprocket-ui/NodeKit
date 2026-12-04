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
import { cleanup, render, screen } from '@testing-library/react';
import { Checkbox, CheckboxContext } from '@sprocketui-react/checkbox';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vite-plus/test';

import type { CheckboxProps } from '@sprocketui-react/checkbox';

const input = (): HTMLInputElement => screen.getByRole('checkbox');
const label = (): HTMLElement => input().closest('label') as HTMLElement;
const indicator = (): HTMLElement | null => screen.queryByTestId('indicator');

describe('Sprocket UI - Checkbox', () => {
  beforeEach(async () => {
    await page.viewport(800, 600);
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    cleanup();
    await userEvent.unhover(page.elementLocator(document.body));
  });

  describe('rendering', () => {
    test('renders a label wrapping a native checkbox input', () => {
      render(<Checkbox>Accept</Checkbox>);

      expect(label().tagName).toBe('LABEL');
      expect(input()).toHaveAttribute('type', 'checkbox');
      expect(label()).toContainElement(input());
      expect(label()).toHaveClass('__sprocket:=[checkbox]');
    });

    test('is named by its children', () => {
      render(<Checkbox>Remember me</Checkbox>);

      expect(screen.getByRole('checkbox', { name: 'Remember me' })).toBeInTheDocument();
    });

    test('hides the native input visually but keeps it in the accessibility tree', () => {
      render(<Checkbox>Accept</Checkbox>);

      // The input sits in a wrapper that clips it down to a single pixel.
      const box = (input().parentElement as HTMLElement).getBoundingClientRect();

      expect(box.width).toBeLessThanOrEqual(1);
      expect(box.height).toBeLessThanOrEqual(1);
      expect(input()).not.toHaveAttribute('aria-hidden');
    });

    test('Checkbox.Root is the same component', () => {
      render(<Checkbox.Root defaultSelected>Accept</Checkbox.Root>);

      expect(input()).toBeChecked();
      expect(label()).toHaveClass('__sprocket:=[checkbox]');
    });

    test('forwards className, style and data attributes to the label', () => {
      render(
        <Checkbox className="box" style={{ color: 'red' }} data-testid="terms">
          Accept
        </Checkbox>
      );

      expect(screen.getByTestId('terms')).toBe(label());
      expect(label()).toHaveClass('box');
      expect(label()).toHaveStyle({ color: 'rgb(255, 0, 0)' });
    });

    test('forwards id, name, value and form to the input', () => {
      render(
        <Checkbox id="terms" name="terms" value="yes" form="signup">
          Accept
        </Checkbox>
      );

      expect(input()).toHaveAttribute('id', 'terms');
      expect(input()).toHaveAttribute('name', 'terms');
      expect(input()).toHaveAttribute('value', 'yes');
      expect(input()).toHaveAttribute('form', 'signup');
    });
  });

  describe('refs', () => {
    test('ref points at the label and inputRef at the input', () => {
      const ref = createRef<HTMLLabelElement>();
      const inputRef = createRef<HTMLInputElement>();

      render(
        <Checkbox ref={ref} inputRef={inputRef}>
          Accept
        </Checkbox>
      );

      expect(ref.current).toBe(label());
      expect(inputRef.current).toBe(input());
    });
  });

  describe('selection', () => {
    test('is unselected by default and toggles when clicked', async () => {
      const onChange = vi.fn();
      render(<Checkbox onChange={onChange}>Accept</Checkbox>);

      expect(input()).not.toBeChecked();

      await userEvent.click(page.elementLocator(label()));

      expect(input()).toBeChecked();
      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenLastCalledWith(true);
      expect(label()).toHaveAttribute('data-selected', 'true');
    });

    test('clicking moves focus to the input, without a focus ring', async () => {
      render(<Checkbox>Accept</Checkbox>);

      await userEvent.click(page.elementLocator(label()));

      // Safari does not do this on its own, so the checkbox does it.
      expect(input()).toHaveFocus();
      await expect.poll(() => label().getAttribute('data-focus')).toBe('true');
      expect(label()).not.toHaveAttribute('data-focus-visible');
    });

    test('clicking a disabled checkbox does not move focus to it', async () => {
      render(<Checkbox isDisabled>Accept</Checkbox>);

      await userEvent.click(page.elementLocator(label()), { force: true });

      expect(input()).not.toHaveFocus();
      expect(label()).not.toHaveAttribute('data-focus');
    });

    test('respects defaultSelected', () => {
      render(<Checkbox defaultSelected>Accept</Checkbox>);

      expect(input()).toBeChecked();
    });

    test('controlled: follows isSelected', async () => {
      const onChange = vi.fn();
      const { rerender } = render(
        <Checkbox isSelected={false} onChange={onChange}>
          Accept
        </Checkbox>
      );

      await userEvent.click(page.elementLocator(label()));

      expect(onChange).toHaveBeenLastCalledWith(true);
      expect(input()).not.toBeChecked();

      rerender(
        <Checkbox isSelected onChange={onChange}>
          Accept
        </Checkbox>
      );

      expect(input()).toBeChecked();
    });

    test('toggles with the Space key', async () => {
      render(<Checkbox>Accept</Checkbox>);

      input().focus();
      await userEvent.keyboard(' ');

      expect(input()).toBeChecked();
    });

    test('isDisabled blocks changes', async () => {
      const onChange = vi.fn();
      render(
        <Checkbox isDisabled onChange={onChange}>
          Accept
        </Checkbox>
      );

      await userEvent.click(page.elementLocator(label()), { force: true });

      expect(input()).toBeDisabled();
      expect(input()).not.toBeChecked();
      expect(onChange).not.toHaveBeenCalled();
      expect(label()).toHaveAttribute('data-disabled', 'true');
    });

    test('isIndeterminate sets the mixed state', () => {
      render(<Checkbox isIndeterminate>Select all</Checkbox>);

      expect(input()).toBePartiallyChecked();
      expect(label()).toHaveAttribute('data-indeterminate', 'true');
    });
  });

  // Behaviour that differs between browser engines when left to the browser,
  // and so has to hold in each of them.
  describe('browser behaviour', () => {
    const hiddenBox = (): DOMRect => (input().parentElement as HTMLElement).getBoundingClientRect();

    test('the native input stays hidden before, during and after interaction', async () => {
      render(<Checkbox>Accept</Checkbox>);

      expect(hiddenBox().width).toBeLessThanOrEqual(1);

      await userEvent.click(page.elementLocator(label()));
      expect(input()).toHaveFocus();
      expect(hiddenBox().width).toBeLessThanOrEqual(1);
      expect(hiddenBox().height).toBeLessThanOrEqual(1);

      input().blur();
      expect(hiddenBox().width).toBeLessThanOrEqual(1);
    });

    test('the hidden input does not add to the size of the label', () => {
      render(
        <>
          <Checkbox data-testid="with">Accept</Checkbox>
          <label data-testid="plain">Accept</label>
        </>
      );

      const withInput = screen.getByTestId('with').getBoundingClientRect();
      const plain = screen.getByTestId('plain').getBoundingClientRect();

      expect(withInput.width).toBeCloseTo(plain.width, 0);
      expect(withInput.height).toBeCloseTo(plain.height, 0);
    });

    test('clicking the text, not just the box, selects and focuses', async () => {
      render(
        <Checkbox style={{ display: 'inline-flex', gap: 40 }}>
          <span data-testid="box" style={{ width: 16, height: 16 }} />
          <span data-testid="text">Accept the terms</span>
        </Checkbox>
      );

      await userEvent.click(page.getByTestId('text'));

      expect(input()).toBeChecked();
      expect(input()).toHaveFocus();

      await userEvent.click(page.getByTestId('box'));

      expect(input()).not.toBeChecked();
      expect(input()).toHaveFocus();
    });

    test('a double click toggles twice and does not select the label text', async () => {
      const onChange = vi.fn();
      render(<Checkbox onChange={onChange}>Accept the terms</Checkbox>);

      await userEvent.dblClick(page.elementLocator(label()));

      expect(onChange).toHaveBeenCalledTimes(2);
      expect(input()).not.toBeChecked();
      expect(window.getSelection()?.toString()).toBe('');
    });

    test('focus from a click shows no ring, focus from the keyboard does', async () => {
      render(
        <>
          <button>Before</button>
          <Checkbox>Accept</Checkbox>
        </>
      );

      await userEvent.click(page.elementLocator(label()));

      await expect.poll(() => label().getAttribute('data-focus')).toBe('true');
      expect(label()).not.toHaveAttribute('data-focus-visible');

      // Leave, then come back using the keyboard.
      screen.getByRole('button', { name: 'Before' }).focus();
      await expect.poll(() => label().getAttribute('data-focus')).toBeNull();

      await userEvent.keyboard('{Tab}');

      // Safari only tabs to checkboxes with Option held, unless full keyboard
      // access is switched on in the system. The plain Tab skipped past it, so
      // the attempt starts again from the button.
      if (document.activeElement !== input()) {
        screen.getByRole('button', { name: 'Before' }).focus();
        await userEvent.keyboard('{Alt>}{Tab}{/Alt}');
      }

      expect(input()).toHaveFocus();
      await expect.poll(() => label().getAttribute('data-focus-visible')).toBe('true');
    });

    test('focus leaves cleanly when something else is clicked', async () => {
      render(
        <>
          <Checkbox>Accept</Checkbox>
          <button>Elsewhere</button>
        </>
      );

      await userEvent.click(page.elementLocator(label()));
      await expect.poll(() => label().getAttribute('data-focus')).toBe('true');

      await userEvent.click(page.getByRole('button', { name: 'Elsewhere' }));
      screen.getByRole('button', { name: 'Elsewhere' }).focus();

      await expect.poll(() => label().getAttribute('data-focus')).toBeNull();
      expect(input()).toBeChecked();
    });

    test('reports pressed while the pointer is held on the label', async () => {
      render(<Checkbox>Accept</Checkbox>);

      label().dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
      await expect.poll(() => label().getAttribute('data-pressed')).toBe('true');

      label().dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
      await expect.poll(() => label().getAttribute('data-pressed')).toBeNull();
    });

    test('pressed is cleared when the pointer is dragged off before release', async () => {
      render(<Checkbox>Accept</Checkbox>);

      label().dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
      await expect.poll(() => label().getAttribute('data-pressed')).toBe('true');

      label().dispatchEvent(new PointerEvent('pointerout', { bubbles: true }));
      label().dispatchEvent(new PointerEvent('pointerleave', { bubbles: false }));
      label().dispatchEvent(new PointerEvent('pointercancel', { bubbles: true }));

      await expect.poll(() => label().getAttribute('data-pressed')).toBeNull();
      expect(input()).not.toBeChecked();
    });

    test('hover follows the pointer over the whole label', async () => {
      render(
        <>
          <Checkbox>Accept the terms</Checkbox>
          <button>Elsewhere</button>
        </>
      );

      await userEvent.hover(page.elementLocator(label()));
      await expect.poll(() => label().getAttribute('data-hover')).toBe('true');

      await userEvent.hover(page.getByRole('button', { name: 'Elsewhere' }));
      await expect.poll(() => label().getAttribute('data-hover')).toBeNull();
    });

    test('focusing a checkbox far down the page brings it into view', async () => {
      render(
        <>
          <div style={{ height: 3000 }} />
          <Checkbox>Accept</Checkbox>
        </>
      );

      window.scrollTo(0, 0);
      input().focus();

      await expect
        .poll(() => {
          const rect = label().getBoundingClientRect();

          return rect.top >= 0 && rect.bottom <= window.innerHeight;
        })
        .toBe(true);

      window.scrollTo(0, 0);
    });

    test('clicking does not scroll the page', async () => {
      render(
        <>
          <div style={{ height: 300 }} />
          <Checkbox>Accept</Checkbox>
          <div style={{ height: 3000 }} />
        </>
      );

      window.scrollTo(0, 100);
      const before = window.scrollY;

      await userEvent.click(page.elementLocator(label()));

      expect(input()).toBeChecked();
      expect(window.scrollY).toBe(before);

      window.scrollTo(0, 0);
    });

    test('a read-only checkbox takes focus on click but does not change', async () => {
      const onChange = vi.fn();
      render(
        <Checkbox isReadOnly defaultSelected onChange={onChange}>
          Accept
        </Checkbox>
      );

      await userEvent.click(page.elementLocator(label()));

      expect(input()).toHaveFocus();
      expect(input()).toBeChecked();
      expect(onChange).not.toHaveBeenCalled();
    });
  });

  describe('state passed in', () => {
    function Managed(props: CheckboxProps) {
      const state = useLocalState(false);

      return (
        <>
          <Checkbox {...props} state={state}>
            Accept
          </Checkbox>
          <output data-testid="value">{String(state.value)}</output>
          <button onClick={() => state.set(true)}>Select</button>
        </>
      );
    }

    test('reads and writes the state it is given', async () => {
      render(<Managed />);

      await userEvent.click(page.elementLocator(label()));

      expect(input()).toBeChecked();
      expect(screen.getByTestId('value')).toHaveTextContent('true');
    });

    test('follows the state when it changes elsewhere', async () => {
      render(<Managed />);

      await userEvent.click(page.getByRole('button', { name: 'Select' }));

      expect(input()).toBeChecked();
    });
  });

  describe('render props', () => {
    test('children as a function receive the state', async () => {
      render(
        <Checkbox>
          {({ isSelected, isDisabled }) => (
            <span data-testid="text">{`${isSelected}-${isDisabled}`}</span>
          )}
        </Checkbox>
      );

      expect(screen.getByTestId('text')).toHaveTextContent('false-false');

      await userEvent.click(page.elementLocator(label()));

      expect(screen.getByTestId('text')).toHaveTextContent('true-false');
    });

    test('className and style as functions receive the state', async () => {
      render(
        <Checkbox
          className={({ isSelected }) => (isSelected ? 'on' : 'off')}
          style={({ isSelected }) => ({ opacity: isSelected ? 1 : 0.5 })}
        >
          Accept
        </Checkbox>
      );

      expect(label()).toHaveClass('off');
      expect(label()).toHaveStyle({ opacity: '0.5' });

      await userEvent.click(page.elementLocator(label()));

      expect(label()).toHaveClass('on');
      expect(label()).toHaveStyle({ opacity: '1' });
    });
  });

  describe('context', () => {
    test('takes props from CheckboxContext, and its own props win', () => {
      render(
        <CheckboxContext.Provider value={{ isDisabled: true, name: 'from-context' }}>
          <Checkbox name="own">Accept</Checkbox>
        </CheckboxContext.Provider>
      );

      expect(input()).toBeDisabled();
      expect(input()).toHaveAttribute('name', 'own');
    });
  });

  describe('forms', () => {
    test('submits its value when selected and resets with the form', async () => {
      const onSubmit = vi.fn();

      render(
        <form
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit(new FormData(event.currentTarget));
          }}
        >
          <Checkbox name="newsletter" value="yes">
            Updates
          </Checkbox>
          <button type="submit">Send</button>
          <button type="reset">Reset</button>
        </form>
      );

      await userEvent.click(page.elementLocator(label()));
      await userEvent.click(page.getByRole('button', { name: 'Send' }));

      expect(onSubmit.mock.calls[0][0].get('newsletter')).toBe('yes');

      await userEvent.click(page.getByRole('button', { name: 'Reset' }));

      await expect.poll(() => input().checked).toBe(false);
    });
  });

  describe('validation message position', () => {
    // The browser points its validation message at the input, so these check
    // where the input sits once the browser has reported it invalid.
    const BOX = { display: 'inline-block', width: 20, height: 20 } as const;

    const expectInputOver = (element: Element): void => {
      const target: DOMRect = element.getBoundingClientRect();
      const actual: DOMRect = input().getBoundingClientRect();

      expect(Math.abs(actual.left - target.left)).toBeLessThanOrEqual(0.5);
      expect(Math.abs(actual.top - target.top)).toBeLessThanOrEqual(0.5);
      expect(Math.abs(actual.width - target.width)).toBeLessThanOrEqual(0.5);
      expect(Math.abs(actual.height - target.height)).toBeLessThanOrEqual(0.5);
    };

    test('stays a single hidden pixel until the browser reports it invalid', () => {
      render(
        <Checkbox isRequired>
          <span data-testid="box" style={BOX} />
          Accept
        </Checkbox>
      );

      expect(input().getBoundingClientRect().width).toBeLessThanOrEqual(1);
      expect(input().getBoundingClientRect().height).toBeLessThanOrEqual(1);
    });

    test('covers the box when the form is checked and the checkbox is invalid', () => {
      render(
        <form data-testid="form">
          <Checkbox isRequired style={{ display: 'inline-flex', gap: 8, marginLeft: 40 }}>
            <span data-testid="box" style={BOX} />
            Accept
          </Checkbox>
        </form>
      );

      expect((screen.getByTestId('form') as HTMLFormElement).checkValidity()).toBe(false);

      expectInputOver(screen.getByTestId('box'));
    });

    test('covers the box when the form is submitted', () => {
      const onSubmit = vi.fn((event: { preventDefault: () => void }) => event.preventDefault());

      render(
        <form data-testid="form" onSubmit={onSubmit}>
          <Checkbox isRequired>
            <span data-testid="box" style={BOX} />
            Accept
          </Checkbox>
          <button type="submit">Send</button>
        </form>
      );

      (screen.getByTestId('form') as HTMLFormElement).requestSubmit();

      expect(onSubmit).not.toHaveBeenCalled();
      expectInputOver(screen.getByTestId('box'));
    });

    test('covers the box when reportValidity is called on the input', () => {
      render(
        <Checkbox isRequired>
          <span data-testid="box" style={BOX} />
          Accept
        </Checkbox>
      );

      expect(input().reportValidity()).toBe(false);

      expectInputOver(screen.getByTestId('box'));
    });

    test('does not move while the checkbox is valid', () => {
      render(
        <form data-testid="form">
          <Checkbox isRequired defaultSelected>
            <span data-testid="box" style={BOX} />
            Accept
          </Checkbox>
        </form>
      );

      expect((screen.getByTestId('form') as HTMLFormElement).checkValidity()).toBe(true);
      expect(input().getBoundingClientRect().width).toBeLessThanOrEqual(1);
    });

    test('uses the first element as the box, whatever comes after it', () => {
      render(
        <Checkbox isRequired style={{ display: 'inline-flex', gap: 12 }}>
          <span data-testid="box" style={{ ...BOX, width: 32, height: 32 }} />
          <span data-testid="text">Accept the terms</span>
          <span data-testid="hint">Required</span>
        </Checkbox>
      );

      input().checkValidity();

      expectInputOver(screen.getByTestId('box'));
    });

    test('uses the marked element when the box is not first', () => {
      render(
        <Checkbox isRequired style={{ display: 'inline-flex', gap: 12 }}>
          <span data-testid="text">Accept the terms</span>
          <span data-testid="box" data-sprocket-checkbox-control="" style={BOX} />
        </Checkbox>
      );

      input().checkValidity();

      expectInputOver(screen.getByTestId('box'));
    });

    test('finds a marked box nested inside other elements', () => {
      render(
        <Checkbox isRequired>
          <span data-testid="wrapper" style={{ display: 'inline-block', padding: 10 }}>
            <span data-testid="box" data-sprocket-checkbox-control="" style={BOX} />
          </span>
          Accept
        </Checkbox>
      );

      input().checkValidity();

      expectInputOver(screen.getByTestId('box'));
    });

    test('covers the whole label when it holds only text', () => {
      render(<Checkbox isRequired>Accept</Checkbox>);

      input().checkValidity();

      expectInputOver(label());
    });

    test('is right when no ancestor is positioned and the page has a margin', () => {
      document.body.style.margin = '37px';

      try {
        render(
          <Checkbox isRequired>
            <span data-testid="box" style={BOX} />
            Accept
          </Checkbox>
        );

        input().checkValidity();

        expectInputOver(screen.getByTestId('box'));
      } finally {
        document.body.style.margin = '';
      }
    });

    test('is right when the label itself is positioned', () => {
      render(
        <Checkbox isRequired style={{ position: 'relative', display: 'inline-flex', padding: 9 }}>
          <span data-testid="box" style={BOX} />
          Accept
        </Checkbox>
      );

      input().checkValidity();

      expectInputOver(screen.getByTestId('box'));
    });

    test('is right inside a positioned ancestor with a border and padding', () => {
      render(
        <div style={{ position: 'relative', margin: 30, padding: 14, border: '6px solid black' }}>
          <Checkbox isRequired>
            <span data-testid="box" style={BOX} />
            Accept
          </Checkbox>
        </div>
      );

      input().checkValidity();

      expectInputOver(screen.getByTestId('box'));
    });

    test('is right inside a container that has been scrolled', () => {
      render(
        <div
          data-testid="scroller"
          style={{ position: 'relative', height: 100, overflow: 'auto', border: '1px solid black' }}
        >
          <div style={{ height: 300 }} />
          <Checkbox isRequired>
            <span data-testid="box" style={BOX} />
            Accept
          </Checkbox>
          <div style={{ height: 300 }} />
        </div>
      );

      screen.getByTestId('scroller').scrollTop = 260;
      input().checkValidity();

      expectInputOver(screen.getByTestId('box'));
    });

    test('is right when the page has been scrolled', () => {
      render(
        <>
          <div style={{ height: 1500 }} />
          <Checkbox isRequired>
            <span data-testid="box" style={BOX} />
            Accept
          </Checkbox>
          <div style={{ height: 1500 }} />
        </>
      );

      window.scrollTo(0, 1200);

      try {
        input().checkValidity();

        expectInputOver(screen.getByTestId('box'));
      } finally {
        window.scrollTo(0, 0);
      }
    });

    test('is right in a right-to-left layout', () => {
      render(
        <div dir="rtl">
          <Checkbox isRequired style={{ display: 'inline-flex', gap: 8 }}>
            <span data-testid="box" style={BOX} />
            Accept
          </Checkbox>
        </div>
      );

      input().checkValidity();

      expectInputOver(screen.getByTestId('box'));
    });

    test('follows the box when the layout changes between two checks', () => {
      const { rerender } = render(
        <Checkbox isRequired style={{ display: 'inline-flex', marginLeft: 0 }}>
          <span data-testid="box" style={BOX} />
          Accept
        </Checkbox>
      );

      input().checkValidity();
      expectInputOver(screen.getByTestId('box'));

      rerender(
        <Checkbox isRequired style={{ display: 'inline-flex', marginLeft: 150, marginTop: 60 }}>
          <span data-testid="box" style={{ ...BOX, width: 44, height: 28 }} />
          Accept
        </Checkbox>
      );

      input().checkValidity();
      expectInputOver(screen.getByTestId('box'));
    });

    test('leaves the input where it is when the box has no size', () => {
      render(
        <Checkbox isRequired>
          <span data-testid="box" style={{ display: 'none' }} />
          Accept
        </Checkbox>
      );

      input().checkValidity();

      expect(input().getBoundingClientRect().width).toBeLessThanOrEqual(1);
    });

    test('stays invisible and adds nothing to the label once it covers the box', () => {
      render(
        <>
          <Checkbox isRequired data-testid="with" style={{ display: 'inline-flex', gap: 8 }}>
            <span style={BOX} />
            Accept
          </Checkbox>
          <label data-testid="plain" style={{ display: 'inline-flex', gap: 8 }}>
            <span style={BOX} />
            Accept
          </label>
        </>
      );

      input().checkValidity();

      const hidden = input().parentElement as HTMLElement;
      const withInput = screen.getByTestId('with').getBoundingClientRect();
      const plain = screen.getByTestId('plain').getBoundingClientRect();

      expect(getComputedStyle(hidden).clipPath).toBe('inset(50%)');
      expect(getComputedStyle(hidden).position).toBe('absolute');
      expect(withInput.width).toBeCloseTo(plain.width, 0);
      expect(withInput.height).toBeCloseTo(plain.height, 0);
    });

    test('pressing the box still selects it after the input covers the box', async () => {
      const onChange = vi.fn();

      render(
        <Checkbox isRequired onChange={onChange}>
          <span data-testid="box" style={BOX} />
          Accept
        </Checkbox>
      );

      input().checkValidity();

      await userEvent.click(page.getByTestId('box'));

      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenCalledWith(true);
      expect(input()).toBeChecked();
      expect(input()).toHaveFocus();
      expect(input().checkValidity()).toBe(true);
    });

    test('reportValidity focuses the input without leaving it off the box', () => {
      render(
        <Checkbox isRequired>
          <span data-testid="box" style={BOX} />
          Accept
        </Checkbox>
      );

      input().reportValidity();

      expect(input()).toHaveFocus();
      expectInputOver(screen.getByTestId('box'));
    });

    test('a disabled checkbox is never reported, so it does not move', () => {
      render(
        <form data-testid="form">
          <Checkbox isRequired isDisabled>
            <span data-testid="box" style={BOX} />
            Accept
          </Checkbox>
        </form>
      );

      expect((screen.getByTestId('form') as HTMLFormElement).checkValidity()).toBe(true);
      expect(input().getBoundingClientRect().width).toBeLessThanOrEqual(1);
    });

    test('only the invalid checkboxes in a form move', () => {
      render(
        <form data-testid="form">
          <Checkbox isRequired defaultSelected aria-label="first">
            <span data-testid="first-box" style={BOX} />
          </Checkbox>
          <Checkbox isRequired aria-label="second">
            <span data-testid="second-box" style={BOX} />
          </Checkbox>
        </form>
      );

      (screen.getByTestId('form') as HTMLFormElement).checkValidity();

      const first = screen.getByRole('checkbox', { name: 'first' });
      const second = screen.getByRole('checkbox', { name: 'second' });
      const target = screen.getByTestId('second-box').getBoundingClientRect();

      expect(first.getBoundingClientRect().width).toBeLessThanOrEqual(1);
      expect(Math.abs(second.getBoundingClientRect().left - target.left)).toBeLessThanOrEqual(0.5);
      expect(Math.abs(second.getBoundingClientRect().width - target.width)).toBeLessThanOrEqual(
        0.5
      );
    });
  });

  describe('Checkbox.Indicator', () => {
    test('is rendered only while the checkbox is selected', async () => {
      render(
        <Checkbox>
          <Checkbox.Indicator data-testid="indicator">✓</Checkbox.Indicator>
          Accept
        </Checkbox>
      );

      expect(indicator()).toBeNull();

      await userEvent.click(page.elementLocator(label()));

      expect(indicator()).toBeInTheDocument();
      expect(indicator()).toHaveTextContent('✓');
      expect(indicator()).toHaveAttribute('data-selected', 'true');

      await userEvent.click(page.elementLocator(label()));

      expect(indicator()).toBeNull();
    });

    test('is rendered while the checkbox is indeterminate', () => {
      render(
        <Checkbox isIndeterminate>
          <Checkbox.Indicator data-testid="indicator">–</Checkbox.Indicator>
          Select all
        </Checkbox>
      );

      expect(indicator()).toBeInTheDocument();
      expect(indicator()).toHaveAttribute('data-indeterminate', 'true');
      expect(indicator()).not.toHaveAttribute('data-selected');
    });

    test('forceMount keeps it rendered when unselected', () => {
      render(
        <Checkbox>
          <Checkbox.Indicator forceMount data-testid="indicator" />
          Accept
        </Checkbox>
      );

      expect(indicator()).toBeInTheDocument();
      expect(indicator()).not.toHaveAttribute('data-selected');
    });

    test('is a span hidden from assistive technology, with the internal class', () => {
      render(
        <Checkbox defaultSelected>
          <Checkbox.Indicator data-testid="indicator">✓</Checkbox.Indicator>
          Accept
        </Checkbox>
      );

      expect(indicator()?.tagName).toBe('SPAN');
      expect(indicator()).toHaveAttribute('aria-hidden', 'true');
      expect(indicator()).toHaveClass('__sprocket:=[checkbox-indicator]');
      // The tick is decoration, so it is not part of the name.
      expect(screen.getByRole('checkbox', { name: 'Accept' })).toBeInTheDocument();
    });

    test('accepts as, className, style and a ref', () => {
      const ref = createRef<HTMLElement>();

      render(
        <Checkbox defaultSelected>
          <Checkbox.Indicator
            ref={ref}
            as="div"
            className="tick"
            style={{ color: 'red' }}
            data-testid="indicator"
          />
          Accept
        </Checkbox>
      );

      expect(indicator()?.tagName).toBe('DIV');
      expect(indicator()).toHaveClass('tick');
      expect(indicator()).toHaveStyle({ color: 'rgb(255, 0, 0)' });
      expect(ref.current).toBe(indicator());
    });

    test('children as a function receive the checkbox state', () => {
      render(
        <Checkbox isIndeterminate>
          <Checkbox.Indicator data-testid="indicator">
            {({ isIndeterminate }) => (isIndeterminate ? '–' : '✓')}
          </Checkbox.Indicator>
          Select all
        </Checkbox>
      );

      expect(indicator()).toHaveTextContent('–');
    });

    test('SPR0702: throws when used outside a Checkbox', () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});

      expect(() => render(<Checkbox.Indicator />)).toThrow(
        '[sprocket-react.checkbox] SPR0702: Checkbox.Indicator must be used within a Checkbox.'
      );
    });
  });
});
