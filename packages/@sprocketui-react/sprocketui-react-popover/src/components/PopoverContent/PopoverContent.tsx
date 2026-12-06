/*
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

// oxlint-disable react-hooks/rules-of-hooks -- Internal Fn pattern, called via forwardRef.
// oxlint-disable typescript/no-explicit-any -- Polymorphic component requires any.

/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

'use client';

import { assert } from '@necto/assert';
import { kebabCase } from '@necto/strings';
import { useRenderer } from '@necto-react/hooks';
import { PopperPortal } from '@necto-react/popper';
import { Primitive } from '@necto-react/components';
import { mergeRefs, mergeProps } from '@necto/mergers';
import { useContext, useMemo, forwardRef } from 'react';

import { usePopoverContent } from '../../hooks';
import { POPOVER_CONTENT_NAME } from '../../constants';
import { PopoverContext, PopoverArrowContext } from '../../contexts';

import type {
  ElementType,
  ForwardedRef,
  ReactElement,
  RefAttributes,
  ForwardRefExoticComponent
} from 'react';
import type { UseRendererReturn } from '@necto-react/hooks';
import type { PopoverContentProps } from './PopoverContent.types';
import type { PopoverContextValue, PopoverArrowContextValue } from '../../contexts';

/**
 * @internal
 * Internal render function for the PopoverContent component.
 */
function PopoverContentFn(
  props: PopoverContentProps,
  ref: ForwardedRef<HTMLElement>
): ReactElement | null {
  const context: PopoverContextValue | null = useContext(PopoverContext);

  assert(
    context,
    __DEV__
      ? '[sprocket-react.popover] SPR0403: Popover.Content must be used within a <Popover> component.'
      : '[sprocket-react.popover] SPR0403: https://sprocketui.com/docs/errors?variant=react#SPR0403'
  );

  const { slot, ...restProps } = props;

  const {
    refs,
    arrowX,
    arrowY,
    arrowRef,
    isMounted,
    isExiting,
    isEntering,
    elementType,
    cssVariables,
    contentProps,
    isPositioned,
    floatingStyles,
    finalPlacement,
    getFloatingProps,
    isReferenceHidden
  } = usePopoverContent(
    {
      ...restProps,
      triggerRef: context.triggerRef,
      // A popover opened by hovering does not take focus away from where it is.
      autoFocus: restProps.autoFocus ?? context.trigger !== 'hover'
    },
    context
  );

  const placementSide = (finalPlacement.split('-')[0] ?? null) as
    | 'top'
    | 'bottom'
    | 'left'
    | 'right'
    | null;

  const arrowContextValue: PopoverArrowContextValue = useMemo(
    (): PopoverArrowContextValue => ({
      arrowX,
      arrowY,
      arrowRef,
      placement: placementSide
    }),
    [placementSide, arrowX, arrowY, arrowRef]
  );

  const renderProps: UseRendererReturn = useRenderer({
    ...(restProps as any),
    values: {
      isExiting,
      isEntering,
      close: context.close,
      isOpen: context.isOpen,
      placement: finalPlacement ?? null
    },
    defaultClassName: `__sprocket:=[${kebabCase(POPOVER_CONTENT_NAME)}]`,
    style: (values: any) => ({
      ...(props.style instanceof Function ? props.style(values) : props.style)
    })
  });

  const domProps: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(restProps)) {
    if (key.startsWith('data-') || key.startsWith('aria-') || key === 'title') {
      domProps[key] = value;
    }
  }

  if (!(isMounted || context.isOpen)) {
    return null;
  }

  return (
    <PopperPortal>
      <Primitive
        as={elementType}
        {...domProps}
        {...renderProps}
        {...getFloatingProps({ ref: mergeRefs(ref, refs.setFloating) })}
        {...mergeProps(contentProps, context.popoverProps)}
        style={{
          ...floatingStyles,
          ...cssVariables,
          ...(renderProps.style as Record<string, unknown>),
          ...((!isPositioned || isReferenceHidden) && { visibility: 'hidden' })
        }}
        data-reference-hidden={isReferenceHidden ? 'true' : undefined}
        slot={slot || undefined}
      >
        <PopoverArrowContext.Provider value={arrowContextValue}>
          {renderProps.children}
        </PopoverArrowContext.Provider>
      </Primitive>
    </PopperPortal>
  );
}

/**
 * A PopoverContent component for Sprocket UI.
 * The floating element of a popover: positioned against the trigger, rendered
 * in a portal, and closed by Escape or a press outside.
 */
export const PopoverContent: ForwardRefExoticComponent<
  Omit<PopoverContentProps<ElementType>, 'ref'> & RefAttributes<HTMLElement>
> & {
  Root: ForwardRefExoticComponent<
    Omit<PopoverContentProps<ElementType>, 'ref'> & RefAttributes<HTMLElement>
  >;
} = Object.assign(
  forwardRef<HTMLElement, Omit<PopoverContentProps<ElementType>, 'ref'>>(
    (props: Omit<PopoverContentProps<ElementType>, 'ref'>, ref: ForwardedRef<HTMLElement>) =>
      PopoverContentFn(props as PopoverContentProps, ref)
  ),
  {
    Root: forwardRef<HTMLElement, Omit<PopoverContentProps<ElementType>, 'ref'>>(
      (props: Omit<PopoverContentProps<ElementType>, 'ref'>, ref: ForwardedRef<HTMLElement>) =>
        PopoverContentFn(props as PopoverContentProps, ref)
    )
  }
);

PopoverContent.displayName = POPOVER_CONTENT_NAME;
