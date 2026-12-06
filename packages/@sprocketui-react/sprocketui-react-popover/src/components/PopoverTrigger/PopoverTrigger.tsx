/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

'use client';

import { assert } from '@necto/assert';
import { mergeProps } from '@necto/mergers';
import { useContext, cloneElement, useCallback, isValidElement } from 'react';

import { PopoverContext } from '../../contexts';
import { POPOVER_TRIGGER_NAME } from '../../constants';

import type { ReactElement } from 'react';
import type { PopoverContextValue } from '../../contexts';
import type { PopoverTriggerProps } from './PopoverTrigger.types';

/**
 * @internal
 * Internal render function for the PopoverTrigger component.
 */
function PopoverTriggerFn(props: PopoverTriggerProps): ReactElement {
  const { children } = props;
  const context: PopoverContextValue | null = useContext(PopoverContext);

  assert(
    context,
    __DEV__
      ? '[sprocket-react.popover] SPR0401: Popover.Trigger must be used within a <Popover> component.'
      : '[sprocket-react.popover] SPR0401: https://sprocketui.com/docs/errors?variant=react#SPR0401'
  );

  const { triggerRef, triggerProps } = context;

  const setRef = useCallback(
    (node: Element | null): void => {
      triggerRef.current = node;
    },
    [triggerRef]
  );

  const acceptsRef: boolean =
    isValidElement(children) &&
    (typeof children.type === 'string' ||
      typeof children.type === 'function' ||
      (typeof children.type === 'object' && children.type !== null && '$$typeof' in children.type));

  assert(
    acceptsRef,
    __DEV__
      ? '[sprocket-react.popover] SPR0402: Popover.Trigger requires its child to forward refs. ' +
          'Wrap your component in React.forwardRef() or use a native HTML element.'
      : '[sprocket-react.popover] SPR0402: https://sprocketui.com/docs/errors?variant=react#SPR0402'
  );

  return cloneElement(
    children,
    mergeProps(children.props as Record<string, unknown>, triggerProps, { ref: setRef })
  );
}

/**
 * A PopoverTrigger component for Sprocket UI.
 * Makes its child the element that opens and closes the popover.
 */
export const PopoverTrigger: typeof PopoverTriggerFn & {
  displayName?: string;
  Root: typeof PopoverTriggerFn;
} = Object.assign(PopoverTriggerFn, {
  Root: PopoverTriggerFn
});

PopoverTrigger.displayName = POPOVER_TRIGGER_NAME;
