/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import '@testing-library/jest-dom';

import { Progress } from '@sprocketui-react/progress';
import { render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, test, vi } from 'vite-plus/test';

describe('Sprocket UI - Progress', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  test('renders a progressbar with default range and value', () => {
    render(<Progress />);

    const bar = screen.getByRole('progressbar');

    expect(bar).toBeInstanceOf(HTMLDivElement);
    expect(bar).toHaveAttribute('aria-valuemin', '0');
    expect(bar).toHaveAttribute('aria-valuemax', '100');
    expect(bar).toHaveAttribute('aria-valuenow', '0');
    expect(bar).toHaveAttribute('aria-valuetext', '0%');
    expect(bar).toHaveClass('__sprocket:=[progress]');
  });

  test('reflects value as a percentage of a custom range', () => {
    render(<Progress value={5} minValue={0} maxValue={10} />);

    const bar = screen.getByRole('progressbar');

    expect(bar).toHaveAttribute('aria-valuenow', '5');
    expect(bar).toHaveAttribute('aria-valuemax', '10');
    expect(bar).toHaveAttribute('aria-valuetext', '50%');
  });

  test('clamps values outside the range instead of throwing', () => {
    const { rerender } = render(<Progress value={150} />);

    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100');
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuetext', '100%');

    rerender(<Progress value={-5} />);

    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0');
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuetext', '0%');
  });

  test('uses label as the accessible name and keeps the value text', () => {
    render(<Progress value={40} label="Uploading" />);

    const bar = screen.getByRole('progressbar', { name: 'Uploading' });

    expect(bar).toHaveAttribute('aria-valuetext', '40%');
  });

  test('forwards aria-label, aria-labelledby, id and className', () => {
    const { rerender } = render(
      <Progress value={40} aria-label="Upload" id="upload" className="bar" />
    );

    const bar = screen.getByRole('progressbar', { name: 'Upload' });

    expect(bar).toHaveAttribute('id', 'upload');
    expect(bar.className).toContain('bar');

    rerender(
      <>
        <span id="caption">Export</span>
        <Progress value={40} label="Ignored" aria-labelledby="caption" />
      </>
    );

    expect(screen.getByRole('progressbar', { name: 'Export' })).not.toHaveAttribute('aria-label');
  });

  test('formatOptions "percent" describes progress through the range', () => {
    render(<Progress value={5} maxValue={20} formatOptions="percent" />);

    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuetext', '25%');
  });

  test('formatOptions "decimal" describes the value as a plain number', () => {
    render(<Progress value={1500} maxValue={2000} formatOptions="decimal" />);

    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuetext', '1,500');
  });

  test('formatOptions "fraction" describes the value out of the range', () => {
    render(<Progress value={3} maxValue={10} formatOptions="fraction" />);

    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuetext', '3 of 10');
  });

  test('formatOptions "fraction" counts from minValue', () => {
    render(<Progress value={15} minValue={10} maxValue={30} formatOptions="fraction" />);

    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuetext', '5 of 20');
  });

  test('formatOptions accepts Intl.NumberFormat options', () => {
    render(
      <Progress
        value={3}
        maxValue={10}
        formatOptions={{ style: 'unit', unit: 'megabyte', unitDisplay: 'short' }}
      />
    );

    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuetext', '3 MB');
  });

  test('percent-style options are given the fraction of the range', () => {
    render(
      <Progress
        value={1}
        maxValue={8}
        formatOptions={{ style: 'percent', minimumFractionDigits: 1 }}
      />
    );

    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuetext', '12.5%');
  });

  test('locale changes how the value is written', () => {
    const { rerender } = render(
      <Progress value={1500} maxValue={2000} formatOptions="decimal" locale="de-DE" />
    );

    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuetext', '1.500');

    rerender(<Progress value={1500} maxValue={2000} formatOptions="decimal" locale="en-US" />);

    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuetext', '1,500');
  });

  test('a ready-made formatter keeps its own locale', () => {
    render(
      <Progress
        value={1500}
        maxValue={2000}
        locale="en-US"
        formatOptions={new Intl.NumberFormat('de-DE')}
      />
    );

    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuetext', '1.500');
  });

  test('does not put formatOptions or locale on the element', () => {
    render(<Progress value={3} formatOptions="decimal" locale="de-DE" />);

    expect(screen.getByRole('progressbar')).not.toHaveAttribute('locale');
    expect(screen.getByRole('progressbar')).not.toHaveAttribute('formatoptions');
  });

  test('formats the value text with a custom formatter', () => {
    render(<Progress value={3} maxValue={10} formatOptions={new Intl.NumberFormat('en-US')} />);

    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuetext', '3');
  });

  test('indeterminate mode drops the value attributes', () => {
    render(<Progress isIndeterminate label="Loading" />);

    const bar = screen.getByRole('progressbar', { name: 'Loading' });

    expect(bar).not.toHaveAttribute('aria-valuenow');
    expect(bar).not.toHaveAttribute('aria-valuetext');
    expect(bar).toHaveAttribute('data-indeterminate', 'true');
    expect(bar).toHaveAttribute('data-sprocket-state', 'indeterminate');
  });

  test('passes progress state to a children render function', () => {
    render(
      <Progress value={25}>
        {({ percentage, valueText, isIndeterminate, isHung }) => (
          <span data-testid="fill" style={{ width: `${percentage * 100}%` }}>
            {valueText} {String(isIndeterminate)} {String(isHung)}
          </span>
        )}
      </Progress>
    );

    expect(screen.getByTestId('fill')).toHaveTextContent('25% false false');
    expect(screen.getByTestId('fill').style.width).toBe('25%');
  });

  test('passes isComplete to a children render function', () => {
    const { rerender } = render(
      <Progress value={99}>
        {({ isComplete }) => <span data-testid="done">{String(isComplete)}</span>}
      </Progress>
    );

    expect(screen.getByTestId('done')).toHaveTextContent('false');

    rerender(
      <Progress value={100}>
        {({ isComplete }) => <span data-testid="done">{String(isComplete)}</span>}
      </Progress>
    );

    expect(screen.getByTestId('done')).toHaveTextContent('true');
  });

  test('renders with a custom element', () => {
    render(<Progress as="section" value={10} />);

    expect(screen.getByRole('progressbar').tagName).toBe('SECTION');
  });

  test('marks the bar complete at the maximum value, and only then', () => {
    const { rerender } = render(<Progress value={99} />);
    const bar = screen.getByRole('progressbar');

    expect(bar).not.toHaveAttribute('data-complete');
    expect(bar).not.toHaveAttribute('data-sprocket-state');

    rerender(<Progress value={100} />);

    expect(bar).toHaveAttribute('data-complete', 'true');
    expect(bar).toHaveAttribute('data-sprocket-state', 'complete');

    rerender(<Progress value={50} minValue={10} maxValue={50} />);

    expect(bar).toHaveAttribute('data-sprocket-state', 'complete');

    rerender(<Progress isIndeterminate value={100} />);

    expect(bar).not.toHaveAttribute('data-complete');
    expect(bar).toHaveAttribute('data-sprocket-state', 'indeterminate');
  });

  test('becomes hung when progress stalls, and recovers when it moves', async () => {
    const { rerender } = render(<Progress value={10} hungTimeout={50} />);
    const bar = screen.getByRole('progressbar');

    expect(bar).not.toHaveAttribute('data-hung');

    await waitFor(() => expect(bar).toHaveAttribute('data-hung', 'true'));
    expect(bar).toHaveAttribute('data-sprocket-state', 'hung');

    rerender(<Progress value={20} hungTimeout={50} />);

    expect(bar).not.toHaveAttribute('data-hung');
  });

  test('never becomes hung when complete or indeterminate', async () => {
    const { rerender } = render(<Progress value={100} hungTimeout={20} />);

    await new Promise((resolve) => setTimeout(resolve, 80));
    expect(screen.getByRole('progressbar')).not.toHaveAttribute('data-hung');

    rerender(<Progress isIndeterminate hungTimeout={20} />);

    await new Promise((resolve) => setTimeout(resolve, 80));
    expect(screen.getByRole('progressbar')).not.toHaveAttribute('data-hung');
  });

  test('SPR0601: throws when maxValue is not greater than minValue', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(() => render(<Progress value={5} minValue={5} maxValue={5} />)).toThrow(
      '[sprocket-react.progress] SPR0601: "maxValue" (5) must be greater than "minValue" (5).'
    );
  });
});
