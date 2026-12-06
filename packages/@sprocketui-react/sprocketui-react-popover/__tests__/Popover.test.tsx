/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import '@testing-library/jest-dom';

import { Popover } from '@sprocketui-react/popover';
import { userEvent } from 'vite-plus/test/browser';
import { createRef, forwardRef, useRef, useState } from 'react';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vite-plus/test';

import type { ForwardedRef, ReactElement, ReactNode } from 'react';
import type { PopoverProps, PopoverContentProps } from '@sprocketui-react/popover';

interface FixtureProps {
  popover?: Partial<PopoverProps>;
  content?: Partial<PopoverContentProps> & Record<string, unknown>;
  children?: ReactNode;
}

function Fixture({ popover, content, children }: FixtureProps): ReactElement {
  return (
    <div style={{ padding: 120 }}>
      <Popover {...popover}>
        <Popover.Trigger>
          <button type="button">Settings</button>
        </Popover.Trigger>
        <Popover.Content data-testid="content" transitionDuration={0} {...content}>
          {children ?? <Popover.Close>Done</Popover.Close>}
        </Popover.Content>
      </Popover>
      <button type="button">Outside</button>
    </div>
  );
}

const trigger = (): HTMLElement => screen.getByRole('button', { name: 'Settings' });
const content = (): HTMLElement => screen.getByTestId('content');
const queryContent = (): HTMLElement | null => screen.queryByTestId('content');

const openPopover = async (): Promise<void> => {
  await userEvent.click(trigger());
  await waitFor(() => expect(content()).toBeVisible());
};

describe('Sprocket UI - Popover', () => {
  afterEach(() => {
    cleanup();
  });

  describe('opening and closing', () => {
    test('renders only the trigger until it is opened', () => {
      render(<Fixture />);

      expect(trigger()).toBeVisible();
      expect(queryContent()).toBeNull();
    });

    test('the root renders no element of its own', () => {
      const { container } = render(
        <Popover>
          <Popover.Trigger>
            <button type="button">Settings</button>
          </Popover.Trigger>
        </Popover>
      );

      expect(container.children).toHaveLength(1);
      expect(container.firstElementChild?.tagName).toBe('BUTTON');
    });

    test('pressing the trigger opens the content in a portal, as a dialog', async () => {
      const { container } = render(<Fixture />);

      await openPopover();

      expect(content()).toHaveAttribute('role', 'dialog');
      expect(container.contains(content())).toBe(false);
      expect(trigger()).toHaveAttribute('aria-expanded', 'true');
      expect(trigger()).toHaveAttribute('aria-controls', content().id);
    });

    test('pressing the trigger again closes it', async () => {
      render(<Fixture />);

      await openPopover();
      await userEvent.click(trigger());

      await waitFor(() => expect(queryContent()).toBeNull());
    });

    test('Escape closes it and focus returns to the trigger', async () => {
      render(<Fixture />);

      await openPopover();
      await userEvent.keyboard('{Escape}');

      await waitFor(() => expect(queryContent()).toBeNull());
      expect(trigger()).toHaveFocus();
    });

    test('a press outside closes it', async () => {
      render(<Fixture />);

      await openPopover();
      await userEvent.click(screen.getByRole('button', { name: 'Outside' }));

      await waitFor(() => expect(queryContent()).toBeNull());
    });

    test('starts open with defaultOpen', async () => {
      render(<Fixture popover={{ defaultOpen: true }} />);

      await waitFor(() => expect(content()).toBeVisible());
    });

    test('can be controlled', async () => {
      function Controlled(): ReactElement {
        const [isOpen, setOpen] = useState(false);

        return (
          <>
            <Fixture popover={{ isOpen, onOpenChange: setOpen }} />
            <output>{isOpen ? 'open' : 'closed'}</output>
          </>
        );
      }

      render(<Controlled />);

      await openPopover();
      expect(screen.getByRole('status')).toHaveTextContent('open');

      await userEvent.keyboard('{Escape}');
      await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('closed'));
    });

    test('a disabled popover does not open', async () => {
      render(<Fixture popover={{ isDisabled: true }} />);

      await userEvent.click(trigger(), { force: true });

      expect(queryContent()).toBeNull();
    });

    test('reports opening and closing', async () => {
      const onOpenChange = vi.fn();

      render(<Fixture popover={{ onOpenChange }} />);

      await openPopover();
      await userEvent.keyboard('{Escape}');

      await waitFor(() => expect(onOpenChange.mock.calls).toEqual([[true], [false]]));
    });
  });

  describe('trigger="hover"', () => {
    const hover = { trigger: 'hover', delay: 0, closeDelay: 50 } as const;
    const outside = (): HTMLElement => screen.getByRole('button', { name: 'Outside' });

    test('says how it is triggered on the trigger', () => {
      const { unmount } = render(<Fixture />);

      expect(trigger()).toHaveAttribute('data-trigger', 'press');
      unmount();

      render(<Fixture popover={hover} />);

      expect(trigger()).toHaveAttribute('data-trigger', 'hover');
    });

    test('opens when the pointer rests on the trigger, and closes when it leaves', async () => {
      render(<Fixture popover={hover} />);

      await userEvent.hover(trigger());
      await waitFor(() => expect(content()).toBeVisible());

      await userEvent.hover(outside());
      await waitFor(() => expect(queryContent()).toBeNull());
    });

    test('waits for the delay before opening', async () => {
      // The delay is long, so that a slow machine cannot use it up before the check.
      render(<Fixture popover={{ trigger: 'hover', delay: 1500 }} />);

      await userEvent.hover(trigger());
      await new Promise((resolve) => setTimeout(resolve, 100));

      expect(queryContent()).toBeNull();

      await waitFor(() => expect(content()).toBeVisible(), { timeout: 5000 });
    });

    test('does not open when the pointer leaves before the delay is over', async () => {
      const onOpenChange = vi.fn();

      // The delay is far longer than the two pointer moves can take, even on
      // a slow machine, so the pointer has always left before it is over.
      render(<Fixture popover={{ trigger: 'hover', delay: 2000, onOpenChange }} />);

      await userEvent.hover(trigger());
      await userEvent.hover(outside());
      await new Promise((resolve) => setTimeout(resolve, 2400));

      expect(queryContent()).toBeNull();
      expect(onOpenChange).not.toHaveBeenCalled();
    });

    test('stays open while the pointer is on the content', async () => {
      render(<Fixture popover={{ ...hover, closeDelay: 150 }} />);

      await userEvent.hover(trigger());
      await waitFor(() => expect(content()).toBeVisible());

      await userEvent.hover(content());
      await new Promise((resolve) => setTimeout(resolve, 400));

      expect(content()).toBeVisible();

      await userEvent.hover(outside());
      await waitFor(() => expect(queryContent()).toBeNull());
    });

    test('with no close delay, the pointer can still cross the gap to the content', async () => {
      render(
        <Fixture popover={{ trigger: 'hover', delay: 0, closeDelay: 0 }} content={{ offset: 40 }} />
      );

      await userEvent.hover(trigger());
      await waitFor(() => expect(content()).toBeVisible());

      const from = trigger().getBoundingClientRect();
      const to = content().getBoundingClientRect();
      const x = from.left + from.width / 2;

      // Step by step through the gap, as a hand would move it.
      for (let y = from.bottom - 2; y <= to.top + 6; y += 4) {
        await userEvent.hover(document.body, { position: { x, y } });
        expect(queryContent()).not.toBeNull();
      }

      await new Promise((resolve) => setTimeout(resolve, 200));
      expect(content()).toBeVisible();

      await userEvent.hover(outside());
      await waitFor(() => expect(queryContent()).toBeNull());
    });

    test('with no close delay, it still stays open while focus is inside the content', async () => {
      render(<Fixture popover={{ trigger: 'hover', delay: 0, closeDelay: 0 }} />);

      await userEvent.hover(trigger());
      await waitFor(() => expect(content()).toBeVisible());

      screen.getByRole('button', { name: 'Done' }).focus();
      await userEvent.hover(outside());
      await new Promise((resolve) => setTimeout(resolve, 200));

      expect(content()).toBeVisible();

      await userEvent.keyboard('{Escape}');
      await waitFor(() => expect(queryContent()).toBeNull());
    });

    test('with no close delay, moving focus between fields inside does not close it', async () => {
      render(
        <Fixture popover={{ trigger: 'hover', delay: 0, closeDelay: 0 }}>
          <input aria-label="First" />
          <input aria-label="Second" />
        </Fixture>
      );

      await userEvent.hover(trigger());
      await waitFor(() => expect(content()).toBeVisible());

      screen.getByRole('textbox', { name: 'First' }).focus();
      await userEvent.hover(outside());
      screen.getByRole('textbox', { name: 'Second' }).focus();
      await new Promise((resolve) => setTimeout(resolve, 150));

      expect(content()).toBeVisible();
      expect(screen.getByRole('textbox', { name: 'Second' })).toHaveFocus();
    });

    test('with no close delay, leaving sideways closes it at once', async () => {
      render(
        <Fixture popover={{ trigger: 'hover', delay: 0, closeDelay: 0 }} content={{ offset: 40 }} />
      );

      await userEvent.hover(trigger());
      await waitFor(() => expect(content()).toBeVisible());

      const from = trigger().getBoundingClientRect();

      await userEvent.hover(document.body, {
        position: { x: from.left - 60, y: from.top + from.height / 2 }
      });

      await waitFor(() => expect(queryContent()).toBeNull());
    });

    test('does not move focus into the content', async () => {
      render(<Fixture popover={hover} />);

      await userEvent.hover(trigger());
      await waitFor(() => expect(content()).toBeVisible());

      expect(content().contains(document.activeElement)).toBe(false);
    });

    test('moves focus into the content when autoFocus is asked for', async () => {
      render(<Fixture popover={hover} content={{ autoFocus: true }} />);

      await userEvent.hover(trigger());

      await waitFor(() => expect(screen.getByRole('button', { name: 'Done' })).toHaveFocus());
    });

    test('opens on keyboard focus and closes on blur', async () => {
      render(
        <>
          <button type="button">First</button>
          <Fixture popover={hover} />
        </>
      );

      screen.getByRole('button', { name: 'First' }).focus();
      await userEvent.keyboard('{Tab}');

      // Safari does not move focus to buttons with Tab unless the user has turned that on.
      if (document.activeElement !== trigger()) {
        return;
      }

      await waitFor(() => expect(content()).toBeVisible());

      await userEvent.keyboard('{Shift>}{Tab}{/Shift}');

      await waitFor(() => expect(queryContent()).toBeNull());
    });

    test('a press opens it at once, and a second press does not close it', async () => {
      render(<Fixture popover={{ trigger: 'hover', delay: 5000, closeDelay: 5000 }} />);

      await userEvent.click(trigger());
      await waitFor(() => expect(content()).toBeVisible());

      await userEvent.click(trigger());

      expect(content()).toBeVisible();
    });

    test('Escape still closes it', async () => {
      render(<Fixture popover={{ trigger: 'hover', delay: 0, closeDelay: 5000 }} />);

      await userEvent.hover(trigger());
      await waitFor(() => expect(content()).toBeVisible());

      await userEvent.keyboard('{Escape}');

      await waitFor(() => expect(queryContent()).toBeNull());
    });

    test('stays open while the trigger has keyboard focus, even when the pointer leaves', async () => {
      render(
        <>
          <button type="button">First</button>
          <Fixture popover={hover} />
        </>
      );

      screen.getByRole('button', { name: 'First' }).focus();
      await userEvent.keyboard('{Tab}');

      if (document.activeElement !== trigger()) {
        return;
      }

      await waitFor(() => expect(content()).toBeVisible());

      await userEvent.hover(trigger());
      await userEvent.hover(outside());
      await new Promise((resolve) => setTimeout(resolve, 300));

      expect(content()).toBeVisible();

      await userEvent.keyboard('{Escape}');
      await waitFor(() => expect(queryContent()).toBeNull());
    });

    test('stays open while focus is inside the content, and does not reopen when it closes', async () => {
      const onOpenChange = vi.fn();

      render(<Fixture popover={{ ...hover, onOpenChange }} content={{ autoFocus: true }} />);

      await userEvent.hover(trigger());
      await waitFor(() => expect(screen.getByRole('button', { name: 'Done' })).toHaveFocus());

      await userEvent.hover(outside());
      await new Promise((resolve) => setTimeout(resolve, 300));

      expect(content()).toBeVisible();

      await userEvent.keyboard('{Escape}');
      await waitFor(() => expect(queryContent()).toBeNull());
      await new Promise((resolve) => setTimeout(resolve, 300));

      expect(trigger()).toHaveFocus();
      expect(queryContent()).toBeNull();
      expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
    });

    test('a disabled hover popover does not open', async () => {
      render(<Fixture popover={{ ...hover, isDisabled: true }} />);

      await userEvent.hover(trigger());
      await new Promise((resolve) => setTimeout(resolve, 150));

      expect(queryContent()).toBeNull();
    });

    test('a press popover ignores hovering', async () => {
      render(<Fixture />);

      await userEvent.hover(trigger());
      await new Promise((resolve) => setTimeout(resolve, 350));

      expect(queryContent()).toBeNull();
    });
  });

  describe('Popover.Trigger', () => {
    test("keeps the child's own props and handlers", async () => {
      const onClick = vi.fn();

      render(
        <Popover>
          <Popover.Trigger>
            <button type="button" className="mine" onClick={onClick}>
              Settings
            </button>
          </Popover.Trigger>
          <Popover.Content data-testid="content">Text</Popover.Content>
        </Popover>
      );

      await openPopover();

      expect(trigger()).toHaveClass('mine');
      expect(onClick).toHaveBeenCalledTimes(1);
    });

    test('works with a component that only forwards onClick, ARIA and data attributes', async () => {
      // Stands in for a design-system button that handles presses itself and
      // drops raw pointer handlers.
      const Strict = forwardRef(
        (props: Record<string, unknown>, ref: ForwardedRef<HTMLButtonElement>) => {
          const allowed = Object.fromEntries(
            Object.entries(props).filter(
              ([key]) => key === 'onClick' || key.startsWith('aria-') || key.startsWith('data-')
            )
          );

          return (
            <button type="button" ref={ref} {...allowed}>
              Settings
            </button>
          );
        }
      );

      render(
        <Popover>
          <Popover.Trigger>
            <Strict />
          </Popover.Trigger>
          <Popover.Content data-testid="content" transitionDuration={0}>
            <Popover.Close as={Strict} aria-label="Done" />
          </Popover.Content>
        </Popover>
      );

      await openPopover();

      expect(trigger()).toHaveAttribute('aria-expanded', 'true');

      await userEvent.click(screen.getByRole('button', { name: 'Done' }));

      await waitFor(() => expect(queryContent()).toBeNull());
    });

    test('works with a component that forwards its ref', async () => {
      const Custom = forwardRef((props: object, ref: ForwardedRef<HTMLButtonElement>) => (
        <button type="button" ref={ref} {...props}>
          Settings
        </button>
      ));

      render(
        <Popover>
          <Popover.Trigger>
            <Custom />
          </Popover.Trigger>
          <Popover.Content data-testid="content">Text</Popover.Content>
        </Popover>
      );

      await openPopover();

      expect(content()).toBeVisible();
    });
  });

  describe('Popover.Content', () => {
    test('passes placement and offset through', async () => {
      render(<Fixture content={{ placement: 'right', offset: 16 }} />);

      await openPopover();

      const triggerRect = trigger().getBoundingClientRect();
      const contentRect = content().getBoundingClientRect();

      expect(content()).toHaveAttribute('data-placement', 'right');
      expect(Math.round(contentRect.left - triggerRect.right)).toBe(16);
    });

    test('has the default class name, and takes a custom one', async () => {
      const { unmount } = render(<Fixture />);

      await openPopover();
      expect(content().className).toContain('popover-content');
      unmount();

      render(<Fixture content={{ className: 'card' }} />);

      await openPopover();
      expect(content()).toHaveClass('card');
    });

    test('class name and children can be functions of the popover state', async () => {
      render(
        <Fixture
          content={{
            className: ({ placement, isOpen }: { placement: string | null; isOpen: boolean }) =>
              `card card-${placement} ${isOpen ? 'is-open' : ''}`
          }}
        >
          {
            (({ close }: { close: () => void }) => (
              <button type="button" onClick={close}>
                Save and close
              </button>
            )) as unknown as ReactNode
          }
        </Fixture>
      );

      await openPopover();

      expect(content()).toHaveClass('card', 'card-bottom', 'is-open');

      await userEvent.click(screen.getByRole('button', { name: 'Save and close' }));

      await waitFor(() => expect(queryContent()).toBeNull());
    });

    test('merges its own style with the position and the CSS variables', async () => {
      render(<Fixture content={{ style: { backgroundColor: 'rgb(1, 2, 3)' } }} />);

      await openPopover();

      expect(content().style.backgroundColor).toBe('rgb(1, 2, 3)');
      expect(content().style.position).not.toBe('');
      expect(content().style.getPropertyValue('--sprocket-popover-transform-origin')).toBe(
        'center top'
      );
    });

    test('passes data and aria attributes to the element, and not its own options', async () => {
      render(<Fixture content={{ 'aria-label': 'Display settings', 'data-kind': 'menu' }} />);

      await openPopover();

      expect(content()).toHaveAttribute('aria-label', 'Display settings');
      expect(content()).toHaveAttribute('data-kind', 'menu');
      expect(content()).not.toHaveAttribute('transitionduration');
      expect(content()).not.toHaveAttribute('placement');
      expect(content()).not.toHaveAttribute('offset');
    });

    test('forwards its ref to the element', async () => {
      const ref = createRef<HTMLElement>();

      render(
        <Popover defaultOpen>
          <Popover.Trigger>
            <button type="button">Settings</button>
          </Popover.Trigger>
          <Popover.Content ref={ref} data-testid="content">
            Text
          </Popover.Content>
        </Popover>
      );

      await waitFor(() => expect(content()).toBeVisible());

      expect(ref.current).toBe(content());
    });

    test('renders as another element', async () => {
      render(<Fixture content={{ as: 'section' }} />);

      await openPopover();

      expect(content().tagName).toBe('SECTION');
    });

    test('positions against anchorRef when it is given', async () => {
      function Anchored(): ReactElement {
        const anchorRef = useRef<HTMLDivElement>(null);

        return (
          <div style={{ padding: 120 }}>
            <Popover>
              <Popover.Trigger>
                <button type="button">Settings</button>
              </Popover.Trigger>
              <Popover.Content data-testid="content" anchorRef={anchorRef}>
                Text
              </Popover.Content>
            </Popover>
            <div
              ref={anchorRef}
              data-testid="anchor"
              style={{ width: 200, height: 20, marginTop: 80 }}
            />
          </div>
        );
      }

      render(<Anchored />);

      await openPopover();

      const anchorRect = screen.getByTestId('anchor').getBoundingClientRect();

      expect(Math.round(content().getBoundingClientRect().top - anchorRect.bottom)).toBe(8);
    });

    test('focus moves to the first focusable element inside', async () => {
      render(
        <Fixture>
          <input aria-label="Name" />
          <Popover.Close>Done</Popover.Close>
        </Fixture>
      );

      await openPopover();

      await waitFor(() => expect(screen.getByRole('textbox', { name: 'Name' })).toHaveFocus());
    });
  });

  describe('placement', () => {
    const SIDES = ['top', 'right', 'bottom', 'left'] as const;
    const ALIGNMENTS = ['', '-start', '-end'] as const;
    const PLACEMENTS = SIDES.flatMap((side) =>
      ALIGNMENTS.map((alignment) => `${side}${alignment}`)
    );

    // The trigger sits in the middle of the window, so every side has room.
    function Centered({ placement, arrow }: { placement: string; arrow?: boolean }): ReactElement {
      return (
        <Popover>
          <Popover.Trigger>
            <button
              type="button"
              style={{
                position: 'fixed',
                top: '50%',
                left: '50%',
                width: 60,
                height: 30,
                padding: 0
              }}
            >
              Settings
            </button>
          </Popover.Trigger>
          <Popover.Content
            data-testid="content"
            transitionDuration={0}
            placement={placement as PopoverContentProps['placement']}
            style={{ width: 120, height: 70, boxSizing: 'border-box' }}
          >
            {arrow && <Popover.Arrow data-testid="arrow" />}
          </Popover.Content>
        </Popover>
      );
    }

    test.each(PLACEMENTS)(
      '%s: sits on that side, 8px away, lined up as asked',
      async (placement) => {
        render(<Centered placement={placement} />);

        await openPopover();

        const [side, alignment] = placement.split('-');
        const anchor = trigger().getBoundingClientRect();
        const box = content().getBoundingClientRect();

        expect(content()).toHaveAttribute('data-placement', placement);

        const gap = {
          top: anchor.top - box.bottom,
          bottom: box.top - anchor.bottom,
          left: anchor.left - box.right,
          right: box.left - anchor.right
        }[side as (typeof SIDES)[number]];

        expect(Math.round(gap)).toBe(8);

        const isVertical = side === 'top' || side === 'bottom';
        const start = isVertical ? [anchor.left, box.left] : [anchor.top, box.top];
        const end = isVertical ? [anchor.right, box.right] : [anchor.bottom, box.bottom];

        if (alignment === 'start') {
          expect(Math.round(start[1] - start[0])).toBe(0);
        } else if (alignment === 'end') {
          expect(Math.round(end[1] - end[0])).toBe(0);
        } else {
          expect(Math.round((start[1] + end[1]) / 2 - (start[0] + end[0]) / 2)).toBe(0);
        }
      }
    );

    test.each([
      ['top', 'center bottom'],
      ['top-start', 'left bottom'],
      ['top-end', 'right bottom'],
      ['bottom', 'center top'],
      ['bottom-start', 'left top'],
      ['bottom-end', 'right top'],
      ['left', 'right center'],
      ['left-start', 'right top'],
      ['left-end', 'right bottom'],
      ['right', 'left center'],
      ['right-start', 'left top'],
      ['right-end', 'left bottom']
    ])('%s: without an arrow, grows from "%s"', async (placement, origin) => {
      render(<Centered placement={placement} />);

      await openPopover();

      expect(content().style.getPropertyValue('--sprocket-popover-transform-origin')).toBe(origin);
    });

    test.each(PLACEMENTS)(
      '%s: the arrow points at the middle of the trigger',
      async (placement) => {
        render(<Centered placement={placement} arrow />);

        await openPopover();

        const [side] = placement.split('-');
        const arrow = screen.getByTestId('arrow');
        const anchor = trigger().getBoundingClientRect();

        await waitFor(() => {
          const tip = arrow.getBoundingClientRect();

          if (side === 'top' || side === 'bottom') {
            expect(
              Math.abs(tip.left + tip.width / 2 - (anchor.left + anchor.width / 2))
            ).toBeLessThan(1.5);
          } else {
            expect(
              Math.abs(tip.top + tip.height / 2 - (anchor.top + anchor.height / 2))
            ).toBeLessThan(1.5);
          }
        });

        expect(arrow).toHaveAttribute('data-placement', side);

        // With an arrow, the content grows from the arrow, not from a corner.
        expect(content().style.getPropertyValue('--sprocket-popover-transform-origin')).toMatch(
          /px/
        );
      }
    );

    test('flips to the other side when there is no room', async () => {
      render(
        <Popover>
          <Popover.Trigger>
            <button type="button" style={{ position: 'fixed', top: 4, left: '50%' }}>
              Settings
            </button>
          </Popover.Trigger>
          <Popover.Content data-testid="content" placement="top" style={{ height: 80 }}>
            Text
          </Popover.Content>
        </Popover>
      );

      await openPopover();

      await waitFor(() => expect(content()).toHaveAttribute('data-placement', 'bottom'));
    });

    test('shifts along the edge to stay inside the window', async () => {
      render(
        <Popover>
          <Popover.Trigger>
            <button type="button" style={{ position: 'fixed', top: '50%', left: 0, width: 40 }}>
              Settings
            </button>
          </Popover.Trigger>
          <Popover.Content data-testid="content" placement="bottom" style={{ width: 200 }}>
            Text
          </Popover.Content>
        </Popover>
      );

      await openPopover();

      await waitFor(() => expect(Math.round(content().getBoundingClientRect().left)).toBe(8));
    });

    test('arrowPadding keeps the arrow away from the corner', async () => {
      render(
        <Popover>
          <Popover.Trigger>
            <button
              type="button"
              style={{ position: 'fixed', top: '50%', left: '50%', width: 10, padding: 0 }}
            >
              Settings
            </button>
          </Popover.Trigger>
          <Popover.Content
            data-testid="content"
            placement="bottom-start"
            arrowPadding={20}
            style={{ width: 160, boxSizing: 'border-box' }}
          >
            <Popover.Arrow data-testid="arrow" />
          </Popover.Content>
        </Popover>
      );

      await openPopover();

      await waitFor(() => {
        const tip = screen.getByTestId('arrow').getBoundingClientRect();

        expect(
          Math.round(tip.left - content().getBoundingClientRect().left)
        ).toBeGreaterThanOrEqual(20);
      });
    });
  });

  describe('Popover.Close', () => {
    test('is a button that closes the popover', async () => {
      render(<Fixture />);

      await openPopover();

      const close = screen.getByRole('button', { name: 'Done' });

      expect(close).toHaveAttribute('type', 'button');

      await userEvent.click(close);

      await waitFor(() => expect(queryContent()).toBeNull());
      expect(trigger()).toHaveFocus();
    });

    test('does nothing when disabled', async () => {
      render(
        <Fixture>
          <Popover.Close isDisabled>Done</Popover.Close>
        </Fixture>
      );

      await openPopover();

      const close = screen.getByRole('button', { name: 'Done' });

      expect(close).toBeDisabled();
      expect(close).toHaveAttribute('data-disabled', 'true');

      await userEvent.click(close, { force: true });

      expect(content()).toBeVisible();
    });

    test('with asChild, its child is the close button and no extra button is rendered', async () => {
      const onClick = vi.fn();

      render(
        <Fixture>
          <Popover.Close asChild>
            <a href="#done" className="link" onClick={onClick}>
              Done
            </a>
          </Popover.Close>
        </Fixture>
      );

      await openPopover();

      expect(content().querySelector('button')).toBeNull();

      await userEvent.click(screen.getByRole('link', { name: 'Done' }));

      expect(onClick).toHaveBeenCalledTimes(1);
      await waitFor(() => expect(queryContent()).toBeNull());
    });

    test('takes a class name, a ref and aria attributes', async () => {
      const ref = createRef<HTMLElement>();

      render(
        <Fixture>
          <Popover.Close ref={ref} className="x" aria-label="Close settings">
            ×
          </Popover.Close>
        </Fixture>
      );

      await openPopover();

      const close = screen.getByRole('button', { name: 'Close settings' });

      expect(close).toHaveClass('x');
      expect(ref.current).toBe(close);
    });
  });

  describe('Popover.Arrow', () => {
    test('renders inside the content and follows the side', async () => {
      render(
        <Fixture content={{ placement: 'top' }}>
          <Popover.Arrow data-testid="arrow" />
        </Fixture>
      );

      await openPopover();

      const arrow = screen.getByTestId('arrow');

      expect(content().contains(arrow)).toBe(true);
      await waitFor(() => expect(arrow).toHaveAttribute('data-placement', 'top'));
    });
  });

  describe('used outside a Popover', () => {
    let consoleError: ReturnType<typeof vi.spyOn>;

    beforeEach(() => {
      consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    });

    afterEach(() => {
      consoleError.mockRestore();
    });

    test('Popover.Trigger throws SPR0401', () => {
      expect(() =>
        render(
          <Popover.Trigger>
            <button type="button">Settings</button>
          </Popover.Trigger>
        )
      ).toThrow(/SPR0401/);
    });

    test('Popover.Content throws SPR0403', () => {
      expect(() => render(<Popover.Content>Text</Popover.Content>)).toThrow(/SPR0403/);
    });

    test('Popover.Close throws SPR0404', () => {
      expect(() => render(<Popover.Close>Done</Popover.Close>)).toThrow(/SPR0404/);
    });
  });

  test('has display names and Root aliases', () => {
    expect(Popover.displayName).toBe('Popover');
    expect(Popover.Trigger.displayName).toBe('PopoverTrigger');
    expect(Popover.Content.displayName).toBe('PopoverContent');
    expect(Popover.Close.displayName).toBe('PopoverClose');
    expect(Popover.Arrow.displayName).toBe('PopoverArrow');
    expect(Popover.Root).toBeDefined();
    expect(Popover.Content.Root).toBeDefined();
  });
});
