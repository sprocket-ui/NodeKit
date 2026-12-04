/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import type { ElementType, HTMLAttributes } from 'react';
import type { RenderProps } from '@necto-react/types';
import type { CheckboxRenderProps } from '../Checkbox/Checkbox.types';

/**
 * Props for the CheckboxIndicator component.
 */
export interface CheckboxIndicatorProps
  extends
    RenderProps<CheckboxRenderProps>,
    Omit<HTMLAttributes<HTMLElement>, 'children' | 'className' | 'style' | 'slot'> {
  /** The element to render. @default "span" */
  as?: ElementType;

  /** Renders the indicator even when the checkbox is neither selected nor indeterminate. */
  forceMount?: boolean;

  // Slot values for React rendering.
  slot?: string | null;
}
