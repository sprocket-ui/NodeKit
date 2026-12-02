/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import '@testing-library/jest-dom';
import { render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vite-plus/test';
import { Tabs, TabListStateContext } from '@sprocketui-react/tabs';

import type { ReactElement } from 'react';

/**
 * Minimal tabs state, used to reach the assertion that only fires when the
 * state context exists but the tab list ref context does not.
 */
const state: any = {
  id: 'tabs',
  selectedValue: null,
  setSelectedValue: () => {},
  focusedKey: null,
  setFocusedKey: () => {},
  orientation: 'horizontal',
  activationMode: 'automatic',
  isDisabled: false,
  isValueDisabled: () => false
};

const cases: Array<[code: string, message: string, element: ReactElement]> = [
  ['SPR0101', 'Tab must be used within a TabList', <Tabs.Tab value="a">A</Tabs.Tab>],
  [
    'SPR0102',
    'TabPanel must be used within a Tabs component',
    <Tabs.Panel value="a">A</Tabs.Panel>
  ],
  [
    'SPR0103',
    'TabPanels must be used within a Tabs component',
    <Tabs.Panels>
      <div />
    </Tabs.Panels>
  ],
  ['SPR0104', 'SelectionIndicator must be used within a TabList', <Tabs.Indicator />],
  [
    'SPR0105',
    'SelectionIndicator must be used within a TabList',
    <TabListStateContext.Provider value={state}>
      <Tabs.Indicator />
    </TabListStateContext.Provider>
  ]
];

describe('Sprocket UI - Tabs error codes', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  test.each(cases)('%s: %s', (code, message, element) => {
    expect(() => render(element)).toThrow(`[sprocket-react.tabs] ${code}: ${message}`);
  });

  test('every code is unique', () => {
    const codes = cases.map(([code]) => code);

    expect(new Set(codes).size).toBe(codes.length);
  });
});
