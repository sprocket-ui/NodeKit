/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import { HTMLElements } from '@necto/dom';

export const DEFAULT_TAB_TAG: keyof HTMLElementTagNameMap = HTMLElements.Div;

export const TAB_NAME = 'Tab' as const;
export const TABS_NAME = 'Tabs' as const;
export const TAB_LIST_NAME = 'TabList' as const;
export const TAB_PANEL_NAME = 'TabPanel' as const;
export const TAB_PANELS_NAME = 'TabPanels' as const;
export const SELECTION_INDICATOR_NAME = 'SelectionIndicator' as const;
