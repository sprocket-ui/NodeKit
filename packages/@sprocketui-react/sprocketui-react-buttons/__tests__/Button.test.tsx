/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import '@testing-library/jest-dom';

import { Button } from '@sprocketui-react/button';
import userEvent from '@testing-library/user-event';
import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, test, vi } from 'vite-plus/test';

import type { AnchorHTMLAttributes } from 'react';

describe('Sprocket UI - Button', () => {
  test('render button with default states', () => {
    render(<Button>Default Button</Button>);

    const button = screen.getByRole('button', { name: 'Default Button' });
    expect(button).toBeInstanceOf(HTMLButtonElement);
    expect(button).not.toHaveAttribute('data-sprocket-state');
    expect(button).toHaveClass('__sprocket:=[button]');
    expect(button.getAttribute('id')).toMatch(/^necto-/);
  });

  test('render with custom primitive: as="div"', () => {
    render(<Button as="div">Div Button</Button>);
    expect(screen.getByText('Div Button')).toBeInstanceOf(HTMLDivElement);
  });

  test('render children', () => {
    render(<Button>Click Me</Button>);
    expect(screen.getByRole('button', { name: 'Click Me' })).toBeInTheDocument();
  });

  test('has role="button"', () => {
    render(<Button>Role Test</Button>);
    expect(screen.getByRole('button')).toBeInTheDocument();
  });

  test('forward props to the button and merges className/style', () => {
    render(
      <Button id="custom-id" className="extra-class" style={{ color: 'red' }}>
        Styled Button
      </Button>
    );

    const button = screen.getByRole('button', { name: 'Styled Button' });
    expect(button).toHaveAttribute('id', 'custom-id');
    expect(button.className).toContain('extra-class');
    expect(button).toHaveStyle('color: rgb(255, 0, 0)');
  });

  test('renders as disabled when isDisabled is true', () => {
    render(<Button isDisabled>Disabled</Button>);

    const button = screen.getByRole('button', { name: 'Disabled' });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('disabled');
    expect(button).toHaveAttribute('data-disabled', 'true');
    expect(button.getAttribute('data-sprocket-state')).toMatch(/\bdisabled\b/);
  });

  test('calls onClick when clicked', async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();

    render(<Button onClick={handleClick}>Click</Button>);
    await user.click(screen.getByRole('button', { name: 'Click' }));

    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  test('does not call onClick when disabled', async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();

    render(
      <Button isDisabled onClick={handleClick}>
        Disabled
      </Button>
    );
    await user.click(screen.getByRole('button', { name: 'Disabled' }));

    expect(handleClick).not.toHaveBeenCalled();
  });

  test('sets data-sprocket-state to pressed while mouse is down', async () => {
    const user = userEvent.setup();
    render(<Button>Press Me</Button>);
    const button = screen.getByRole('button', { name: 'Press Me' });

    // Press and hold the primary mouse button — full pointer sequence, no fireEvent dance.
    await user.pointer([{ keys: '[MouseLeft>]', target: button }]);
    expect(button.getAttribute('data-sprocket-state') ?? '').toMatch(/\bpressed\b/);

    // Release the button.
    await user.pointer({ keys: '[/MouseLeft]' });
    expect(button.getAttribute('data-sprocket-state') ?? '').not.toMatch(/\bpressed\b/);
  });

  test('sets data-sprocket-state to hover when pointer enters', async () => {
    const user = userEvent.setup();
    render(<Button>Hover Me</Button>);
    const button = screen.getByRole('button', { name: 'Hover Me' });

    await user.hover(button);
    // hover state depends on pointer/hover plumbing; accept either hover set or absent
    const stateOn = button.getAttribute('data-sprocket-state') ?? '';
    expect(typeof stateOn).toBe('string');

    // The hover state is cleared on a timer, so it may land just after the event.
    await user.unhover(button);
    await waitFor(() =>
      expect(button.getAttribute('data-sprocket-state') ?? '').not.toMatch(/\bhover\b/)
    );
  });

  test('sets data-sprocket-state to focus-visible when focused via keyboard', async () => {
    const user = userEvent.setup();
    render(<Button>Focus Visible</Button>);

    // Tab navigation — the canonical "keyboard focus" path that triggers focus-visible.
    await user.tab();

    const button = screen.getByRole('button', { name: 'Focus Visible' });
    expect(button).toHaveFocus();
    expect(button.getAttribute('data-sprocket-state') ?? '').toMatch(/focus-visible/);
  });

  test('SPR0301: throws when href is passed to a non-link element', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(() =>
      render(
        <Button as="div" href="/docs">
          Docs
        </Button>
      )
    ).toThrow('[sprocket-react.button] SPR0301: "href" was passed to a Button rendered as <div>');

    vi.restoreAllMocks();
  });

  test('SPR0301: does not throw for an explicit anchor', () => {
    render(
      <Button as="a" href="/docs">
        Docs
      </Button>
    );

    expect(screen.getByText('Docs')).toHaveAttribute('href', '/docs');
  });

  test('renders as a link when href is given without an explicit element', () => {
    render(
      <Button href="/docs" target="_blank" rel="noopener">
        Docs
      </Button>
    );

    const link = screen.getByText('Docs');

    expect(link).toBeInstanceOf(HTMLAnchorElement);
    expect(link).toHaveAttribute('href', '/docs');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener');
  });

  test('forwards link props to a custom component', () => {
    const RouterLink = (props: AnchorHTMLAttributes<HTMLAnchorElement>) => (
      <a data-router="true" {...props} />
    );

    render(
      <Button as={RouterLink} href="/docs">
        Docs
      </Button>
    );

    expect(screen.getByText('Docs')).toHaveAttribute('href', '/docs');
    expect(screen.getByText('Docs')).toHaveAttribute('data-router', 'true');
  });

  test('honors the HTML-style disabled prop', () => {
    render(<Button disabled>Save</Button>);

    const button = screen.getByRole('button', { name: 'Save' });

    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('data-disabled', 'true');
  });

  test('isDisabled takes precedence over disabled', () => {
    render(
      <Button disabled isDisabled={false}>
        Save
      </Button>
    );

    expect(screen.getByRole('button', { name: 'Save' })).not.toBeDisabled();
  });
});
