/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vite-plus/test';
import { Button, ToggleButton } from '@sprocketui-react/button';

import type { AnchorHTMLAttributes } from 'react';

describe('Sprocket UI - Button error codes', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  test('SPR0301: throws when href is passed to a non-link element', () => {
    expect(() =>
      render(
        <Button as="div" href="/docs">
          Docs
        </Button>
      )
    ).toThrow('[sprocket-react.button] SPR0301: "href" was passed to a Button rendered as <div>');
  });

  test('SPR0301: does not throw for an explicit anchor', () => {
    render(
      <Button as="a" href="/docs">
        Docs
      </Button>
    );

    expect(screen.getByText('Docs')).toHaveAttribute('href', '/docs');
  });

  test('SPR0302: throws when a ToggleButton switches from controlled to uncontrolled', () => {
    const { rerender } = render(<ToggleButton isSelected>Bold</ToggleButton>);

    expect(() => rerender(<ToggleButton>Bold</ToggleButton>)).toThrow(
      '[sprocket-react.button] SPR0302: ToggleButton changed from controlled to uncontrolled.'
    );
  });

  test('SPR0302: throws when a ToggleButton switches from uncontrolled to controlled', () => {
    const { rerender } = render(<ToggleButton>Bold</ToggleButton>);

    expect(() => rerender(<ToggleButton isSelected={false}>Bold</ToggleButton>)).toThrow(
      '[sprocket-react.button] SPR0302: ToggleButton changed from uncontrolled to controlled.'
    );
  });
});

describe('Sprocket UI - Button misuse fixes', () => {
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
