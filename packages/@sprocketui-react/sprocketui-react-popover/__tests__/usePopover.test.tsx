/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import '@testing-library/jest-dom';

import { useRef } from 'react';
import { PopperPortal } from '@necto-react/popper';
import { userEvent } from 'vite-plus/test/browser';
import { afterEach, describe, expect, test, vi } from 'vite-plus/test';
import { usePopoverContent, usePopoverTrigger } from '@sprocketui-react/popover';
import { act, cleanup, render, renderHook, screen, waitFor } from '@testing-library/react';

import type { ReactElement, ReactNode } from 'react';
import type {
  UsePopoverContentOptions,
  UsePopoverTriggerOptions,
  UsePopoverTriggerReturn
} from '@sprocketui-react/popover';

interface FixtureProps {
  trigger?: UsePopoverTriggerOptions;
  content?: UsePopoverContentOptions;
  children?: ReactNode;
  withAnchor?: boolean;
  onRender?: (state: UsePopoverTriggerReturn) => void;
}

// The two hooks wired together the way the components will wire them.
function Fixture({ trigger, content, children, withAnchor, onRender }: FixtureProps): ReactElement {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const anchorRef = useRef<HTMLDivElement>(null);
  const state = usePopoverTrigger(trigger ?? {}, triggerRef);

  const {
    refs,
    isMounted,
    cssVariables,
    isPositioned,
    contentProps,
    floatingStyles,
    getFloatingProps
  } = usePopoverContent(
    {
      transitionDuration: 0,
      ...content,
      triggerRef,
      anchorRef: withAnchor ? anchorRef : undefined
    },
    state
  );

  onRender?.(state);

  return (
    <div style={{ padding: 100 }}>
      <button data-testid="before">Before</button>
      <button ref={triggerRef} data-testid="trigger" {...state.triggerProps}>
        Open
      </button>
      <div ref={anchorRef} data-testid="anchor" style={{ width: 240, height: 20, marginTop: 60 }} />
      <button data-testid="outside">Outside</button>
      {(isMounted || state.isOpen) && (
        <PopperPortal>
          <div
            data-testid="content"
            {...getFloatingProps({ ref: refs.setFloating })}
            {...contentProps}
            {...state.popoverProps}
            style={{
              ...floatingStyles,
              ...cssVariables,
              ...(!isPositioned && { visibility: 'hidden' })
            }}
          >
            {children ?? 'Popover text'}
          </div>
        </PopperPortal>
      )}
    </div>
  );
}

const trigger = (): HTMLElement => screen.getByTestId('trigger');
const content = (): HTMLElement => screen.getByTestId('content');
const queryContent = (): HTMLElement | null => screen.queryByTestId('content');

const openPopover = async (): Promise<void> => {
  await userEvent.click(trigger());
  await waitFor(() => expect(content()).toBeVisible());
};

describe('Sprocket UI - popover hooks', () => {
  afterEach(() => {
    cleanup();
  });

  describe('usePopoverTrigger', () => {
    test('starts closed, and says so on the trigger', () => {
      render(<Fixture />);

      expect(queryContent()).toBeNull();
      expect(trigger()).toHaveAttribute('aria-expanded', 'false');
      expect(trigger()).toHaveAttribute('aria-haspopup', 'dialog');
      expect(trigger()).toHaveAttribute('data-sprocket-state', 'closed');
      expect(trigger()).not.toHaveAttribute('aria-controls');
      expect(trigger()).not.toHaveAttribute('data-open');
    });

    test('pressing the trigger opens the popover and points the trigger at it', async () => {
      render(<Fixture />);

      await openPopover();

      expect(trigger()).toHaveAttribute('aria-expanded', 'true');
      expect(trigger()).toHaveAttribute('data-open', 'true');
      expect(trigger()).toHaveAttribute('data-sprocket-state', 'open');
      expect(trigger()).toHaveAttribute('aria-controls', content().id);
      expect(content().id).not.toBe('');
    });

    test('pressing the trigger again closes it', async () => {
      render(<Fixture />);

      await openPopover();
      await userEvent.click(trigger());

      await waitFor(() => expect(queryContent()).toBeNull());
      expect(trigger()).toHaveAttribute('aria-expanded', 'false');
    });

    test('Enter and Space on the trigger open it', async () => {
      render(<Fixture content={{ autoFocus: false }} />);

      act(() => trigger().focus());
      await userEvent.keyboard('{Enter}');
      await waitFor(() => expect(content()).toBeVisible());

      await userEvent.keyboard('{Enter}');
      await waitFor(() => expect(queryContent()).toBeNull());

      await userEvent.keyboard(' ');
      await waitFor(() => expect(content()).toBeVisible());
    });

    test('starts open with defaultOpen', async () => {
      render(<Fixture trigger={{ defaultOpen: true }} />);

      await waitFor(() => expect(content()).toBeVisible());
    });

    test('reports each change once', async () => {
      const onOpenChange = vi.fn();

      render(<Fixture trigger={{ onOpenChange }} />);

      await openPopover();
      await userEvent.click(trigger());

      expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
    });

    test('when controlled, it asks to open but does not open by itself', async () => {
      const onOpenChange = vi.fn();
      const { rerender } = render(<Fixture trigger={{ isOpen: false, onOpenChange }} />);

      await userEvent.click(trigger());

      expect(onOpenChange).toHaveBeenCalledWith(true);
      expect(queryContent()).toBeNull();

      rerender(<Fixture trigger={{ isOpen: true, onOpenChange }} />);

      await waitFor(() => expect(content()).toBeVisible());
    });

    test('a disabled trigger does not open the popover', async () => {
      const onOpenChange = vi.fn();

      render(<Fixture trigger={{ isDisabled: true, onOpenChange }} />);

      await userEvent.click(trigger(), { force: true });

      expect(queryContent()).toBeNull();
      expect(onOpenChange).not.toHaveBeenCalled();
      expect(trigger()).toHaveAttribute('data-disabled', 'true');
      expect(trigger()).toHaveAttribute('data-sprocket-state', 'closed disabled');
    });

    test('open, close and toggle work from code, and do nothing when there is no change', () => {
      const onOpenChange = vi.fn();
      const { result } = renderHook(() => usePopoverTrigger({ onOpenChange }, { current: null }));

      act(() => result.current.open());
      act(() => result.current.open());
      expect(result.current.isOpen).toBe(true);

      act(() => result.current.close());
      act(() => result.current.close());
      expect(result.current.isOpen).toBe(false);

      act(() => result.current.toggle());
      expect(result.current.isOpen).toBe(true);
      expect(onOpenChange.mock.calls).toEqual([[true], [false], [true]]);
    });

    test('keeps the same functions and id between renders', () => {
      const { result, rerender } = renderHook(() => usePopoverTrigger({}, { current: null }));
      const first = result.current;

      rerender();

      expect(result.current.open).toBe(first.open);
      expect(result.current.close).toBe(first.close);
      expect(result.current.toggle).toBe(first.toggle);
      expect(result.current.popoverProps.id).toBe(first.popoverProps.id);
    });
  });

  describe('usePopoverContent', () => {
    test('is a dialog, placed below the trigger by default', async () => {
      render(<Fixture />);

      await openPopover();

      expect(content()).toHaveAttribute('role', 'dialog');
      expect(content()).toHaveAttribute('data-placement', 'bottom');
      expect(content()).toHaveAttribute('data-open', 'true');

      const triggerRect = trigger().getBoundingClientRect();
      const contentRect = content().getBoundingClientRect();

      expect(Math.round(contentRect.top - triggerRect.bottom)).toBe(8);
    });

    test('uses the placement and offset it is given', async () => {
      render(<Fixture content={{ placement: 'right', offset: 20 }} />);

      await openPopover();

      const triggerRect = trigger().getBoundingClientRect();
      const contentRect = content().getBoundingClientRect();

      expect(content()).toHaveAttribute('data-placement', 'right');
      expect(Math.round(contentRect.left - triggerRect.right)).toBe(20);
    });

    test('positions against the anchor when one is given', async () => {
      render(<Fixture withAnchor />);

      await openPopover();

      const anchorRect = screen.getByTestId('anchor').getBoundingClientRect();
      const contentRect = content().getBoundingClientRect();

      expect(Math.round(contentRect.top - anchorRect.bottom)).toBe(8);
      expect(content().style.getPropertyValue('--sprocket-popover-trigger-width')).toBe('240px');
    });

    test('exposes the trigger size and the transform origin as CSS variables', async () => {
      render(<Fixture />);

      await openPopover();

      const { width, height } = trigger().getBoundingClientRect();

      await waitFor(() =>
        expect(content().style.getPropertyValue('--sprocket-popover-trigger-width')).toBe(
          `${width}px`
        )
      );
      expect(content().style.getPropertyValue('--sprocket-popover-trigger-height')).toBe(
        `${height}px`
      );
      expect(content().style.getPropertyValue('--sprocket-popover-transform-origin')).toBe(
        'center top'
      );
    });

    test('the transform origin follows the side', async () => {
      render(<Fixture content={{ placement: 'right' }} />);

      await openPopover();

      expect(content().style.getPropertyValue('--sprocket-popover-transform-origin')).toBe(
        'left center'
      );
    });

    test('Escape closes it and returns focus to the trigger', async () => {
      render(
        <Fixture>
          <button data-testid="inside">Inside</button>
        </Fixture>
      );

      await openPopover();
      await waitFor(() => expect(screen.getByTestId('inside')).toHaveFocus());

      await userEvent.keyboard('{Escape}');

      await waitFor(() => expect(queryContent()).toBeNull());
      expect(trigger()).toHaveFocus();
    });

    test('Escape is ignored when shouldCloseOnEscape is off', async () => {
      render(<Fixture content={{ shouldCloseOnEscape: false }} />);

      await openPopover();
      await userEvent.keyboard('{Escape}');

      expect(content()).toBeVisible();
    });

    test('a press outside closes it', async () => {
      const onOpenChange = vi.fn();

      render(<Fixture trigger={{ onOpenChange }} />);

      await openPopover();
      await userEvent.click(screen.getByTestId('outside'));

      await waitFor(() => expect(queryContent()).toBeNull());
      expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
    });

    test('a press outside is ignored when shouldCloseOnOutsidePress is off', async () => {
      render(<Fixture content={{ shouldCloseOnOutsidePress: false }} />);

      await openPopover();
      await userEvent.click(screen.getByTestId('outside'));

      expect(content()).toBeVisible();
    });

    test('a press inside does not close it', async () => {
      render(
        <Fixture>
          <button data-testid="inside">Inside</button>
        </Fixture>
      );

      await openPopover();
      await userEvent.click(screen.getByTestId('inside'));

      expect(content()).toBeVisible();
    });

    test('focus moves to the first focusable element inside when it opens', async () => {
      render(
        <Fixture>
          <p>Text</p>
          <input data-testid="field" />
          <button>Save</button>
        </Fixture>
      );

      await openPopover();

      await waitFor(() => expect(screen.getByTestId('field')).toHaveFocus());
    });

    test('focus moves to the content itself when nothing inside can take it', async () => {
      render(<Fixture />);

      await openPopover();

      await waitFor(() => expect(content()).toHaveFocus());
      expect(content()).toHaveAttribute('tabindex', '-1');
    });

    test('focus stays on the trigger when autoFocus is off', async () => {
      render(
        <Fixture content={{ autoFocus: false }}>
          <button data-testid="inside">Inside</button>
        </Fixture>
      );

      act(() => trigger().focus());
      await userEvent.keyboard('{Enter}');
      await waitFor(() => expect(content()).toBeVisible());

      expect(trigger()).toHaveFocus();
    });

    test('focus is not pulled back to the trigger when it has moved elsewhere', async () => {
      let state!: UsePopoverTriggerReturn;

      render(<Fixture onRender={(value) => (state = value)} />);

      await openPopover();
      act(() => screen.getByTestId('before').focus());
      act(() => state.close());

      await waitFor(() => expect(queryContent()).toBeNull());
      expect(screen.getByTestId('before')).toHaveFocus();
    });

    test('focus is not returned when shouldRestoreFocus is off', async () => {
      render(<Fixture content={{ shouldRestoreFocus: false }} />);

      await openPopover();
      await waitFor(() => expect(content()).toHaveFocus());
      await userEvent.keyboard('{Escape}');

      await waitFor(() => expect(queryContent()).toBeNull());
      expect(trigger()).not.toHaveFocus();
    });

    test('stays mounted in an exiting state for the transition, then unmounts', async () => {
      render(<Fixture content={{ transitionDuration: 300 }} />);

      await openPopover();
      await waitFor(() => expect(content()).toHaveAttribute('data-sprocket-state', 'open'));

      await userEvent.keyboard('{Escape}');

      expect(content()).toHaveAttribute('data-exiting', 'true');
      expect(content()).toHaveAttribute('data-sprocket-state', 'exiting');
      expect(content()).not.toHaveAttribute('data-open');

      await waitFor(() => expect(queryContent()).toBeNull(), { timeout: 2000 });
    });

    test('is in an entering state just after it opens', async () => {
      const states: string[] = [];
      const observer = new MutationObserver(() => {
        const state = queryContent()?.getAttribute('data-sprocket-state');

        if (state && states.at(-1) !== state) {
          states.push(state);
        }
      });

      observer.observe(document.body, { subtree: true, childList: true, attributes: true });
      render(<Fixture content={{ transitionDuration: 100 }} />);

      await openPopover();
      await waitFor(() => expect(content()).toHaveAttribute('data-sprocket-state', 'open'));
      observer.disconnect();

      expect(states[0]).toBe('open entering');
      expect(states.at(-1)).toBe('open');
    });

    test('renders as the element type it is given', () => {
      const { result } = renderHook(() =>
        usePopoverContent({ as: 'section' }, { isOpen: false, close: () => {} })
      );

      expect(result.current.elementType).toBe('section');
    });
  });
});
