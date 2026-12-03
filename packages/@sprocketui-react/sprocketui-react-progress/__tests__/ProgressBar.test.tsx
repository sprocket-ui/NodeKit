/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import '@testing-library/jest-dom';

import { ProgressBar } from '@sprocketui-react/progress';
import { render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, test, vi } from 'vite-plus/test';

describe('Sprocket UI - ProgressBar', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  test('renders a progressbar with default range and value', () => {
    render(<ProgressBar />);

    const bar = screen.getByRole('progressbar');

    expect(bar).toBeInstanceOf(HTMLDivElement);
    expect(bar).toHaveAttribute('aria-valuemin', '0');
    expect(bar).toHaveAttribute('aria-valuemax', '100');
    expect(bar).toHaveAttribute('aria-valuenow', '0');
    expect(bar).toHaveAttribute('aria-valuetext', '0%');
    expect(bar).toHaveClass('__sprocket:=[progress-bar]');
  });

  test('reflects value as a percentage of a custom range', () => {
    render(<ProgressBar value={5} minValue={0} maxValue={10} />);

    const bar = screen.getByRole('progressbar');

    expect(bar).toHaveAttribute('aria-valuenow', '5');
    expect(bar).toHaveAttribute('aria-valuemax', '10');
    expect(bar).toHaveAttribute('aria-valuetext', '50%');
  });

  test('clamps values outside the range instead of throwing', () => {
    const { rerender } = render(<ProgressBar value={150} />);

    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100');
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuetext', '100%');

    rerender(<ProgressBar value={-5} />);

    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0');
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuetext', '0%');
  });

  test('uses label as the accessible name and keeps the value text', () => {
    render(<ProgressBar value={40} label="Uploading" />);

    const bar = screen.getByRole('progressbar', { name: 'Uploading' });

    expect(bar).toHaveAttribute('aria-valuetext', '40%');
  });

  test('forwards aria-label, aria-labelledby, id and className', () => {
    const { rerender } = render(
      <ProgressBar value={40} aria-label="Upload" id="upload" className="bar" />
    );

    const bar = screen.getByRole('progressbar', { name: 'Upload' });

    expect(bar).toHaveAttribute('id', 'upload');
    expect(bar.className).toContain('bar');

    rerender(
      <>
        <span id="caption">Export</span>
        <ProgressBar value={40} label="Ignored" aria-labelledby="caption" />
      </>
    );

    expect(screen.getByRole('progressbar', { name: 'Export' })).not.toHaveAttribute('aria-label');
  });

  test('formats the value text with a custom formatter', () => {
    render(<ProgressBar value={3} maxValue={10} formatOptions={new Intl.NumberFormat('en-US')} />);

    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuetext', '3');
  });

  test('indeterminate mode drops the value attributes', () => {
    render(<ProgressBar isIndeterminate label="Loading" />);

    const bar = screen.getByRole('progressbar', { name: 'Loading' });

    expect(bar).not.toHaveAttribute('aria-valuenow');
    expect(bar).not.toHaveAttribute('aria-valuetext');
    expect(bar).toHaveAttribute('data-indeterminate', 'true');
    expect(bar).toHaveAttribute('data-sprocket-state', 'indeterminate');
  });

  test('passes progress state to a children render function', () => {
    render(
      <ProgressBar value={25}>
        {({ percentage, valueText, isIndeterminate, isHung }) => (
          <span data-testid="fill" style={{ width: `${percentage * 100}%` }}>
            {valueText} {String(isIndeterminate)} {String(isHung)}
          </span>
        )}
      </ProgressBar>
    );

    expect(screen.getByTestId('fill')).toHaveTextContent('25% false false');
    expect(screen.getByTestId('fill').style.width).toBe('25%');
  });

  test('renders with a custom element', () => {
    render(<ProgressBar as="section" value={10} />);

    expect(screen.getByRole('progressbar').tagName).toBe('SECTION');
  });

  test('becomes hung when progress stalls, and recovers when it moves', async () => {
    const { rerender } = render(<ProgressBar value={10} hungTimeout={50} />);
    const bar = screen.getByRole('progressbar');

    expect(bar).not.toHaveAttribute('data-hung');

    await waitFor(() => expect(bar).toHaveAttribute('data-hung', 'true'));
    expect(bar).toHaveAttribute('data-sprocket-state', 'hung');

    rerender(<ProgressBar value={20} hungTimeout={50} />);

    expect(bar).not.toHaveAttribute('data-hung');
  });

  test('never becomes hung when complete or indeterminate', async () => {
    const { rerender } = render(<ProgressBar value={100} hungTimeout={20} />);

    await new Promise((resolve) => setTimeout(resolve, 80));
    expect(screen.getByRole('progressbar')).not.toHaveAttribute('data-hung');

    rerender(<ProgressBar isIndeterminate hungTimeout={20} />);

    await new Promise((resolve) => setTimeout(resolve, 80));
    expect(screen.getByRole('progressbar')).not.toHaveAttribute('data-hung');
  });

  test('SPR0601: throws when maxValue is not greater than minValue', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(() => render(<ProgressBar value={5} minValue={5} maxValue={5} />)).toThrow(
      '[sprocket-react.progress] SPR0601: "maxValue" (5) must be greater than "minValue" (5).'
    );
  });
});
