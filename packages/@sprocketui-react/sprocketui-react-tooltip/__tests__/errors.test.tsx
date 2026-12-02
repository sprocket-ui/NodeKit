/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import '@testing-library/jest-dom';
import { render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vite-plus/test';
import { Tooltip } from '@sprocketui-react/tooltip';

import type { ReactElement } from 'react';

const cases: Array<[code: string, message: string, element: ReactElement]> = [
  [
    'SPR0202',
    'Tooltip.Trigger requires its child to forward refs.',
    <Tooltip>
      <Tooltip.Trigger>
        <>Trigger</>
      </Tooltip.Trigger>
    </Tooltip>
  ],
  [
    'SPR0203',
    'TooltipContent must be used within a <Tooltip> component.',
    <Tooltip.Content>Content</Tooltip.Content>
  ]
];

describe('Sprocket UI - Tooltip error codes', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  test.each(cases)('%s: %s', (code, message, element) => {
    expect(() => render(element)).toThrow(`[sprocket-react.tooltip] ${code}: ${message}`);
  });

  test('SPR0201: Tooltip.Trigger: The trigger element has no dimensions.', () => {
    // The shared setup stubs getBoundingClientRect with a fixed size, so the
    // zero-size case has to be simulated here.
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 0, 0));

    expect(() =>
      render(
        <Tooltip>
          <Tooltip.Trigger>
            <span style={{ display: 'contents' }}>Trigger</span>
          </Tooltip.Trigger>
        </Tooltip>
      )
    ).toThrow(
      '[sprocket-react.tooltip] SPR0201: Tooltip.Trigger: The trigger element has no dimensions.'
    );
  });

  test('every code is unique', () => {
    const codes = cases.map(([code]) => code);

    expect(new Set(codes).size).toBe(codes.length);
  });
});
