/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

'use client';

import { kebabCase } from '@necto/strings';
import { useRef, forwardRef } from 'react';
import { Primitive } from '@necto-react/components';
import { mergeRefs, mergeProps, mergeDefaults } from '@necto/mergers';
import { useContextProps, useRenderer } from '@necto-react/hooks';

import { useProgress } from '../../hooks';
import { ProgressContext } from '../../contexts';
import { PROGRESS_NAME, DEFAULT_PROGRESS_TAG } from '../../constants';

import type {
  RefObject,
  ElementType,
  ForwardedRef,
  ReactElement,
  RefAttributes,
  ForwardRefExoticComponent
} from 'react';
import type { ProgressProps } from './Progress.types';
import type { UseRendererReturn } from '@necto-react/hooks';

/**
 * @internal
 * Internal render function for the Progress component.
 */
function ProgressFn(props: ProgressProps, ref: ForwardedRef<HTMLElement>): ReactElement | null {
  [props, ref] = useContextProps({
    ref,
    props,
    context: ProgressContext as any
  });

  const { slot, elementType } = mergeDefaults(props, {
    elementType: (props.as ?? DEFAULT_PROGRESS_TAG) as typeof props.elementType
  });

  const internalRef: RefObject<HTMLElement | null> = useRef<HTMLElement>(null);

  const { isHung, valueText, isComplete, percentage, progressProps, isIndeterminate } = useProgress(
    props,
    internalRef
  );

  const renderProps: UseRendererReturn = useRenderer({
    ...(props as any),
    values: {
      percentage,
      valueText,
      isIndeterminate,
      isHung,
      isComplete
    },
    defaultClassName: `__sprocket:=[${kebabCase(PROGRESS_NAME)}]`,
    style: (values: any) => ({
      ...(props.style instanceof Function ? props.style(values) : props.style)
    })
  });

  return (
    <Primitive
      as={elementType}
      slot={slot || undefined}
      ref={mergeRefs(ref, internalRef)}
      {...renderProps}
      {...mergeProps(progressProps)}
    >
      {renderProps.children}
    </Primitive>
  );
}

/**
 * A Progress component for Sprocket UI.
 * Displays a visual indicator of progress toward completion.
 */
export const Progress: ForwardRefExoticComponent<
  Omit<ProgressProps<ElementType>, 'ref'> & RefAttributes<HTMLElement>
> & {
  Root: ForwardRefExoticComponent<
    Omit<ProgressProps<ElementType>, 'ref'> & RefAttributes<HTMLElement>
  >;
} = Object.assign(
  forwardRef<HTMLElement, Omit<ProgressProps<ElementType>, 'ref'>>(
    (props: Omit<ProgressProps<ElementType>, 'ref'>, ref: ForwardedRef<HTMLElement>) =>
      ProgressFn(props as ProgressProps, ref)
  ),
  {
    Root: forwardRef<HTMLElement, Omit<ProgressProps<ElementType>, 'ref'>>(
      (props: Omit<ProgressProps<ElementType>, 'ref'>, ref: ForwardedRef<HTMLElement>) =>
        ProgressFn(props as ProgressProps, ref)
    )
  }
);

Progress.displayName = PROGRESS_NAME;
