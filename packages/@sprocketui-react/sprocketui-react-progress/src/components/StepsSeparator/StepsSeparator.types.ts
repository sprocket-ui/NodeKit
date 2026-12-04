/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import type { ReactNode, ElementType, HTMLAttributes } from 'react';
import type { RenderProps } from '@necto-react/types';
import type { StepsItemRenderProps } from '../StepsItem/StepsItem.types';

/**
 * Props for the StepsSeparator component.
 */
export interface StepsSeparatorProps
  extends
    Omit<RenderProps<StepsItemRenderProps>, 'children'>,
    Omit<HTMLAttributes<HTMLElement>, 'children' | 'className' | 'style' | 'slot'> {
  /** Static children, or a function that receives the state of the step. */
  children?:
    | ReactNode
    | ((values: StepsItemRenderProps & { defaultChildren: ReactNode | undefined }) => ReactNode);

  /** The element to render. @default "span" */
  as?: ElementType;

  /** Renders the separator for the last step as well. */
  forceMount?: boolean;

  // Slot values for React rendering.
  slot?: string | null;
}
