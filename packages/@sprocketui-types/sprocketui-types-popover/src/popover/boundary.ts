/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import type { BoundaryOptions } from '@necto/popper';

export type PopoverBoundary = NonNullable<BoundaryOptions['boundary']>;

export type { Padding as PopoverPadding, RootBoundary as PopoverRootBoundary } from '@necto/popper';
