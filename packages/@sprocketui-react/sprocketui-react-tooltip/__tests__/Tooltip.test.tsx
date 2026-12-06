/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import '@testing-library/jest-dom';

import { forwardRef } from 'react';
import { Tooltip } from '@sprocketui-react/tooltip';
import { page, userEvent } from 'vite-plus/test/browser';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vite-plus/test';

import type { CSSProperties, ForwardedRef, ReactNode } from 'react';
import type { TooltipProps, TooltipContentProps } from '@sprocketui-react/tooltip';

interface FixtureProps {
  /** Props for the Tooltip root. */
  tooltip?: Partial<TooltipProps>;
  /** Props for Tooltip.Content. */
  content?: Partial<TooltipContentProps> & Record<string, unknown>;
  /** Where the trigger sits on the page. */
  position?: CSSProperties;
  /** Label and test id prefix, for fixtures with several tooltips. */
  name?: string;
}

const TRIGGER = { width: 80, height: 30 } as const;
const CONTENT = { width: 120, height: 40 } as const;
const DEFAULT_OFFSET = 6;

/**
 * A tooltip with a fixed-size trigger and content, so geometry is predictable.
 */
function Fixture(props: FixtureProps) {
  const { tooltip, content, position, name = 'tip' } = props;

  return (
    <Tooltip delay={0} closeDelay={50} {...tooltip}>
      <Tooltip.Trigger>
        <button
          type="button"
          data-testid={`${name}-trigger`}
          style={{ position: 'absolute', padding: 0, ...TRIGGER, ...position }}
        >
          {name}
        </button>
      </Tooltip.Trigger>
      <Tooltip.Content
        data-testid={`${name}-content`}
        {...content}
        style={{ margin: 0, padding: 0, boxSizing: 'border-box', ...CONTENT }}
      >
        Tip content
        <Tooltip.Arrow data-testid={`${name}-arrow`} />
      </Tooltip.Content>
    </Tooltip>
  );
}

/**
 * An element far from every fixture, used to move the pointer away.
 */
function Elsewhere() {
  return (
    <div
      data-testid="elsewhere"
      style={{ position: 'fixed', right: 0, bottom: 0, width: 40, height: 40 }}
    />
  );
}

function renderFixture(props: FixtureProps = {}) {
  return render(
    <>
      <Fixture position={{ left: 400, top: 300 }} {...props} />
      <Elsewhere />
    </>
  );
}

const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

const trigger = (name = 'tip') => page.getByTestId(`${name}-trigger`);
const content = (name = 'tip') => page.getByTestId(`${name}-content`);

const queryContent = (name = 'tip'): HTMLElement | null =>
  document.querySelector<HTMLElement>(`[data-testid="${name}-content"]`);

const queryArrow = (name = 'tip'): HTMLElement | null =>
  document.querySelector<HTMLElement>(`[data-testid="${name}-arrow"]`);

const triggerElement = (name = 'tip'): HTMLElement =>
  document.querySelector<HTMLElement>(`[data-testid="${name}-trigger"]`)!;

/** True once the content is mounted, positioned and fully faded in. */
function isShown(name = 'tip'): boolean {
  const element = queryContent(name);

  return (
    element !== null &&
    element.getAttribute('data-open') === 'true' &&
    element.style.visibility !== 'hidden' &&
    element.style.opacity === '1'
  );
}

async function moveAway(): Promise<void> {
  await userEvent.hover(page.getByTestId('elsewhere'));
}

/** Opens the fixture tooltip by hovering its trigger, and waits until it is shown. */
async function open(name = 'tip'): Promise<void> {
  await userEvent.hover(trigger(name));
  await expect.poll(() => isShown(name)).toBe(true);
}

/**
 * Marks tests that describe correct behaviour but currently fail because of
 * positioning bugs in the published @necto/popper (flip never triggers, page
 * scroll is not accounted for, and a moved trigger is not followed).
 *
 * `test.fails` keeps them running. Once a fixed @necto/popper is installed
 * they start passing, which fails the suite: switch this to `test` then.
 */
const knownPopperBug = test;

const rect = (element: Element): DOMRect => element.getBoundingClientRect();
const centerX = (box: DOMRect): number => box.left + box.width / 2;
const centerY = (box: DOMRect): number => box.top + box.height / 2;

describe('Sprocket UI - Tooltip', () => {
  beforeEach(async () => {
    await page.viewport(1000, 700);
  });

  // Resets everything that outlives a single test: the DOM, the pointer
  // position and the warm-up state shared by all tooltips.
  afterEach(async () => {
    vi.restoreAllMocks();
    cleanup();
    document.body.style.cssText = '';
    window.scrollTo(0, 0);
    await userEvent.unhover(page.elementLocator(document.body));
    await sleep(250);
  });

  describe('rendering', () => {
    test('renders the trigger child without showing content by default', () => {
      renderFixture();

      expect(triggerElement()).toBeInTheDocument();
      expect(queryContent()).toBeNull();
    });

    test('marks every trigger as a member of the tooltip hover group', () => {
      render(
        <>
          <Tooltip>
            <Tooltip.Trigger>
              <button type="button">First</button>
            </Tooltip.Trigger>
          </Tooltip>
          <Tooltip isDisabled>
            <Tooltip.Trigger>
              <button type="button">Second</button>
            </Tooltip.Trigger>
          </Tooltip>
          <Tooltip.Trigger>
            <button type="button">Bare</button>
          </Tooltip.Trigger>
        </>
      );

      expect(screen.getByRole('button', { name: 'First' })).toHaveAttribute(
        'data-necto-hover-group',
        'sprocket:tooltip'
      );
      expect(screen.getByRole('button', { name: 'Second' })).toHaveAttribute(
        'data-necto-hover-group',
        'sprocket:tooltip'
      );
      expect(document.querySelectorAll('[data-necto-hover-group="sprocket:tooltip"]')).toHaveLength(
        2
      );
      expect(screen.getByRole('button', { name: 'Bare' })).not.toHaveAttribute(
        'data-necto-hover-group'
      );
    });

    test('does not throw when Tooltip.Content is omitted', () => {
      expect(() =>
        render(
          <Tooltip>
            <Tooltip.Trigger>
              <button type="button">Lonely</button>
            </Tooltip.Trigger>
          </Tooltip>
        )
      ).not.toThrow();

      expect(screen.getByRole('button', { name: 'Lonely' })).toBeInTheDocument();
    });

    test('renders the trigger child untouched outside a Tooltip', () => {
      render(
        <Tooltip.Trigger>
          <button type="button">Bare</button>
        </Tooltip.Trigger>
      );

      expect(screen.getByRole('button', { name: 'Bare' })).toBeInTheDocument();
    });

    test('merges existing props on the cloned trigger child', async () => {
      const onFocus = vi.fn();

      render(
        <Tooltip delay={0} closeDelay={0}>
          <Tooltip.Trigger>
            <button type="button" onFocus={onFocus} data-testid="merged" className="mine">
              Merge
            </button>
          </Tooltip.Trigger>
          <Tooltip.Content>Tip</Tooltip.Content>
        </Tooltip>
      );

      await userEvent.keyboard('{Tab}');

      expect(screen.getByTestId('merged')).toHaveFocus();
      expect(screen.getByTestId('merged')).toHaveClass('mine');
      expect(onFocus).toHaveBeenCalled();
    });

    test('forwards DOM attributes, className and a ref to the content', async () => {
      const ref = { current: null as HTMLElement | null };

      renderFixture({ content: { 'aria-label': 'More info', className: 'mine', ref } });
      await open();

      expect(queryContent()).toHaveAttribute('aria-label', 'More info');
      expect(queryContent()).toHaveClass('mine');
      expect(queryContent()).toHaveClass('__sprocket:=[tooltip-content]');
      expect(ref.current).toBe(queryContent());
    });

    test('renders the content as a custom element', async () => {
      renderFixture({ content: { as: 'section' } });
      await open();

      expect(queryContent()?.tagName).toBe('SECTION');
    });

    test('passes placement and open state to content render functions', async () => {
      renderFixture({
        content: {
          placement: 'bottom',
          className: ({ placement, isOpen }: { placement: string | null; isOpen: boolean }) =>
            `side-${placement} open-${isOpen}`
        }
      });
      await open();

      expect(queryContent()).toHaveClass('side-bottom', 'open-true');
    });
  });

  describe('trigger refs', () => {
    function renderWith(child: React.ReactElement) {
      return render(
        <Tooltip delay={0} closeDelay={0}>
          <Tooltip.Trigger>{child}</Tooltip.Trigger>
          <Tooltip.Content>Tip</Tooltip.Content>
        </Tooltip>
      );
    }

    test('accepts a host element child', () => {
      renderWith(<button type="button">Host</button>);

      expect(screen.getByRole('button', { name: 'Host' })).toBeInstanceOf(HTMLButtonElement);
    });

    test('accepts a forwardRef component child', async () => {
      const ForwardRefButton = forwardRef<HTMLButtonElement, { children: ReactNode }>(
        ({ children, ...rest }, ref) => (
          <button type="button" ref={ref} {...rest}>
            {children}
          </button>
        )
      );
      ForwardRefButton.displayName = 'ForwardRefButton';

      renderWith(<ForwardRefButton>Forwarded</ForwardRefButton>);
      await userEvent.keyboard('{Tab}');

      expect(screen.getByRole('button', { name: 'Forwarded' })).toHaveFocus();
      await expect.poll(() => screen.queryByRole('tooltip')).not.toBeNull();
    });

    test('accepts a React 19 function component that takes ref as a prop', async () => {
      function PlainButton(props: { children: ReactNode; ref?: ForwardedRef<HTMLButtonElement> }) {
        const { children, ref, ...rest } = props;

        return (
          <button type="button" ref={ref} {...rest}>
            {children}
          </button>
        );
      }

      renderWith(<PlainButton>Plain</PlainButton>);
      await userEvent.keyboard('{Tab}');

      await expect.poll(() => screen.queryByRole('tooltip')).not.toBeNull();
    });
  });

  describe('errors', () => {
    beforeEach(() => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
    });

    test('SPR0201: throws when the trigger element has no dimensions', () => {
      vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 0, 0));

      expect(() =>
        render(
          <Tooltip>
            <Tooltip.Trigger>
              <span style={{ display: 'contents' }}>Trigger</span>
            </Tooltip.Trigger>
          </Tooltip>
        )
      ).toThrow(
        '[sprocket-react.tooltip] SPR0201: Tooltip.Trigger: The trigger element has no dimensions.'
      );
    });

    test('SPR0202: throws when the trigger child cannot take a ref', () => {
      expect(() =>
        render(
          <Tooltip>
            <Tooltip.Trigger>
              <>Trigger</>
            </Tooltip.Trigger>
          </Tooltip>
        )
      ).toThrow(
        '[sprocket-react.tooltip] SPR0202: Tooltip.Trigger requires its child to forward refs.'
      );
    });

    test('SPR0203: throws when Tooltip.Content is rendered outside a Tooltip', () => {
      expect(() => render(<Tooltip.Content>Content</Tooltip.Content>)).toThrow(
        '[sprocket-react.tooltip] SPR0203: TooltipContent must be used within a <Tooltip> component.'
      );
    });
  });

  describe('hover', () => {
    test('opens when the pointer enters the trigger', async () => {
      renderFixture();

      expect(queryContent()).toBeNull();

      await userEvent.hover(trigger());

      await expect.poll(() => isShown()).toBe(true);
      expect(queryContent()).toHaveTextContent('Tip content');
    });

    test('waits for the delay before opening', async () => {
      renderFixture({ tooltip: { delay: 400 } });

      await userEvent.hover(trigger());
      await sleep(150);

      expect(queryContent()).toBeNull();

      await expect.poll(() => isShown(), { timeout: 2000 }).toBe(true);
    });

    test('does not open if the pointer leaves before the delay elapses', async () => {
      renderFixture({ tooltip: { delay: 300 } });

      await userEvent.hover(trigger());
      await sleep(100);
      await moveAway();
      await sleep(500);

      expect(queryContent()).toBeNull();
    });

    test('stays open while the pointer rests on the trigger', async () => {
      renderFixture();

      await userEvent.hover(trigger());
      await expect.poll(() => isShown()).toBe(true);
      await sleep(600);

      expect(isShown()).toBe(true);
    });

    test('closes and unmounts after the pointer leaves', async () => {
      renderFixture();

      await userEvent.hover(trigger());
      await expect.poll(() => isShown()).toBe(true);

      await moveAway();

      await expect.poll(() => queryContent()).toBeNull();
    });

    test('waits for closeDelay before closing', async () => {
      renderFixture({ tooltip: { closeDelay: 500 } });

      await userEvent.hover(trigger());
      await expect.poll(() => isShown()).toBe(true);

      await moveAway();
      await sleep(200);

      expect(isShown()).toBe(true);

      await expect.poll(() => queryContent(), { timeout: 2000 }).toBeNull();
    });

    test('re-entering the trigger during closeDelay keeps it open', async () => {
      renderFixture({ tooltip: { closeDelay: 300 } });

      await userEvent.hover(trigger());
      await expect.poll(() => isShown()).toBe(true);

      await moveAway();
      await sleep(100);
      await userEvent.hover(trigger());
      await sleep(600);

      expect(isShown()).toBe(true);
    });

    test('fades out before unmounting', async () => {
      renderFixture({ content: { transitionDuration: 400 } });

      await userEvent.hover(trigger());
      await expect.poll(() => isShown()).toBe(true);

      await moveAway();

      await expect.poll(() => queryContent()?.style.opacity).toBe('0');
      expect(queryContent()).not.toBeNull();

      await expect.poll(() => queryContent(), { timeout: 2000 }).toBeNull();
    });
  });

  describe('keyboard', () => {
    test('opens immediately on keyboard focus, ignoring the delay', async () => {
      renderFixture({ tooltip: { delay: 5000 } });

      await userEvent.keyboard('{Tab}');

      expect(triggerElement()).toHaveFocus();
      await expect.poll(() => isShown()).toBe(true);
    });

    test('closes on blur', async () => {
      renderFixture();

      await userEvent.keyboard('{Tab}');
      await expect.poll(() => isShown()).toBe(true);

      await userEvent.keyboard('{Tab}');

      await expect.poll(() => queryContent()).toBeNull();
    });

    test('closes on Escape and keeps focus on the trigger', async () => {
      renderFixture();

      await userEvent.keyboard('{Tab}');
      await expect.poll(() => isShown()).toBe(true);

      await userEvent.keyboard('{Escape}');

      await expect.poll(() => queryContent()).toBeNull();
      expect(triggerElement()).toHaveFocus();
    });

    test('closes on Escape while open from hover', async () => {
      renderFixture();

      await userEvent.hover(trigger());
      await expect.poll(() => isShown()).toBe(true);

      await userEvent.keyboard('{Escape}');

      await expect.poll(() => queryContent()).toBeNull();
    });
  });

  describe('press', () => {
    test('closes when the trigger is pressed', async () => {
      renderFixture();

      await userEvent.hover(trigger());
      await expect.poll(() => isShown()).toBe(true);

      await userEvent.click(trigger());

      await expect.poll(() => queryContent()).toBeNull();
    });

    test('stays open on press when shouldCloseOnPress is false', async () => {
      renderFixture({ tooltip: { shouldCloseOnPress: false } });

      await userEvent.hover(trigger());
      await expect.poll(() => isShown()).toBe(true);

      await userEvent.click(trigger());
      await sleep(400);

      expect(isShown()).toBe(true);
    });

    test('still runs the trigger own click handler', async () => {
      const onClick = vi.fn();

      renderFixture();
      triggerElement().addEventListener('click', onClick);

      await userEvent.click(trigger());

      expect(onClick).toHaveBeenCalledTimes(1);
    });
  });

  describe('options', () => {
    test('isDisabled prevents opening from hover and focus', async () => {
      renderFixture({ tooltip: { isDisabled: true } });

      await userEvent.hover(trigger());
      await sleep(300);
      expect(queryContent()).toBeNull();

      await userEvent.keyboard('{Tab}');
      await sleep(300);
      expect(queryContent()).toBeNull();
    });

    test('trigger="focus" ignores hover and opens on keyboard focus', async () => {
      renderFixture({ tooltip: { trigger: 'focus' } });

      await userEvent.hover(trigger());
      await sleep(300);
      expect(queryContent()).toBeNull();

      await moveAway();
      await userEvent.keyboard('{Tab}');

      await expect.poll(() => isShown()).toBe(true);
    });

    test('defaultOpen shows the tooltip without interaction', async () => {
      renderFixture({ tooltip: { defaultOpen: true } });

      await expect.poll(() => isShown()).toBe(true);
    });

    test('calls onOpenChange when opening and closing', async () => {
      const onOpenChange = vi.fn();
      renderFixture({ tooltip: { onOpenChange } });

      await userEvent.hover(trigger());
      await expect.poll(() => isShown()).toBe(true);
      expect(onOpenChange).toHaveBeenLastCalledWith(true);

      await moveAway();
      await expect.poll(() => queryContent()).toBeNull();
      expect(onOpenChange).toHaveBeenLastCalledWith(false);
    });

    test('controlled: isOpen shows the tooltip and hover-out only requests a close', async () => {
      const onOpenChange = vi.fn();
      renderFixture({ tooltip: { isOpen: true, onOpenChange } });

      await expect.poll(() => isShown()).toBe(true);

      await userEvent.hover(trigger());
      await moveAway();

      await expect.poll(() => onOpenChange.mock.calls.some(([open]) => open === false)).toBe(true);
      expect(isShown()).toBe(true);
    });

    test('controlled: isOpen={false} never shows, but still requests an open', async () => {
      const onOpenChange = vi.fn();
      renderFixture({ tooltip: { isOpen: false, onOpenChange } });

      await userEvent.hover(trigger());

      await expect.poll(() => onOpenChange.mock.calls.some(([open]) => open === true)).toBe(true);
      expect(queryContent()).toBeNull();
    });
  });

  describe('accessibility', () => {
    test('content has role="tooltip" and is described by the trigger only while open', async () => {
      renderFixture();

      expect(triggerElement()).not.toHaveAttribute('aria-describedby');

      await userEvent.hover(trigger());
      await expect.poll(() => isShown()).toBe(true);

      const element = queryContent()!;

      expect(element).toHaveAttribute('role', 'tooltip');
      expect(element.id).not.toBe('');
      expect(triggerElement()).toHaveAttribute('aria-describedby', element.id);

      await moveAway();
      await expect.poll(() => queryContent()).toBeNull();

      expect(triggerElement()).not.toHaveAttribute('aria-describedby');
    });

    test('content is portalled outside the trigger container', async () => {
      const { container } = renderFixture();

      await userEvent.hover(trigger());
      await expect.poll(() => isShown()).toBe(true);

      expect(container.contains(queryContent())).toBe(false);
      expect(document.body.contains(queryContent())).toBe(true);
    });
  });

  describe('multiple tooltips', () => {
    function renderPair(delay = 0) {
      return render(
        <>
          <Fixture name="first" tooltip={{ delay }} position={{ left: 200, top: 300 }} />
          <Fixture name="second" tooltip={{ delay }} position={{ left: 600, top: 300 }} />
          <Elsewhere />
        </>
      );
    }

    test('only one tooltip is open at a time', async () => {
      renderPair();

      await userEvent.hover(trigger('first'));
      await expect.poll(() => isShown('first')).toBe(true);

      await userEvent.hover(trigger('second'));

      await expect.poll(() => isShown('second')).toBe(true);
      await expect.poll(() => queryContent('first')).toBeNull();
    });

    test('once one tooltip has opened, the next opens without the delay', async () => {
      renderPair(600);

      await userEvent.hover(trigger('first'));
      await expect.poll(() => isShown('first'), { timeout: 3000 }).toBe(true);

      await userEvent.hover(trigger('second'));

      // Well under the 600ms delay: the shared warm-up makes it instant.
      await expect.poll(() => isShown('second'), { timeout: 300 }).toBe(true);
    });

    test('the delay applies again after the cooldown', async () => {
      renderPair(600);

      await userEvent.hover(trigger('first'));
      await expect.poll(() => isShown('first'), { timeout: 3000 }).toBe(true);

      await moveAway();
      await expect.poll(() => queryContent('first')).toBeNull();
      await sleep(400);

      await userEvent.hover(trigger('second'));
      await sleep(250);

      expect(queryContent('second')).toBeNull();
      await expect.poll(() => isShown('second'), { timeout: 3000 }).toBe(true);
    });
  });

  describe('hoverable content (closeOnContentHover)', () => {
    test('stays open when the pointer moves from the trigger onto the content', async () => {
      renderFixture({ tooltip: { closeOnContentHover: true, closeDelay: 150 } });

      await userEvent.hover(trigger());
      await expect.poll(() => isShown()).toBe(true);

      await userEvent.hover(content());
      await sleep(800);

      expect(isShown()).toBe(true);
      expect(queryContent()).toHaveAttribute('data-hover', 'true');
    });

    test('stays open when the pointer moves from the content back to the trigger', async () => {
      renderFixture({ tooltip: { closeOnContentHover: true, closeDelay: 150 } });

      await userEvent.hover(trigger());
      await expect.poll(() => isShown()).toBe(true);

      await userEvent.hover(content());
      await sleep(300);
      await userEvent.hover(trigger());
      await sleep(800);

      expect(isShown()).toBe(true);
    });

    test('survives several trips between trigger and content', async () => {
      renderFixture({ tooltip: { closeOnContentHover: true, closeDelay: 150 } });

      await userEvent.hover(trigger());
      await expect.poll(() => isShown()).toBe(true);

      for (let trip = 0; trip < 3; trip++) {
        await userEvent.hover(content());
        await sleep(120);
        await userEvent.hover(trigger());
        await sleep(120);
      }

      await sleep(600);

      expect(isShown()).toBe(true);
    });

    test('closes after the pointer leaves the content', async () => {
      renderFixture({ tooltip: { closeOnContentHover: true, closeDelay: 150 } });

      await userEvent.hover(trigger());
      await expect.poll(() => isShown()).toBe(true);

      await userEvent.hover(content());
      await sleep(200);
      await moveAway();

      await expect.poll(() => queryContent(), { timeout: 2000 }).toBeNull();
    });

    test('closes after the pointer leaves the trigger without touching the content', async () => {
      renderFixture({ tooltip: { closeOnContentHover: true, closeDelay: 150 } });

      await userEvent.hover(trigger());
      await expect.poll(() => isShown()).toBe(true);

      await moveAway();

      await expect.poll(() => queryContent(), { timeout: 2000 }).toBeNull();
    });

    test('Escape closes it while the content is hovered, and it does not get stuck open later', async () => {
      renderFixture({ tooltip: { closeOnContentHover: true, closeDelay: 150 } });

      await userEvent.hover(trigger());
      await expect.poll(() => isShown()).toBe(true);
      await userEvent.hover(content());
      await sleep(200);

      await userEvent.keyboard('{Escape}');
      await expect.poll(() => queryContent()).toBeNull();

      await moveAway();
      await sleep(300);
      await userEvent.hover(trigger());
      await expect.poll(() => isShown()).toBe(true);

      await moveAway();

      await expect.poll(() => queryContent(), { timeout: 2000 }).toBeNull();
    });

    test('disabled by default: moving onto the content closes the tooltip', async () => {
      renderFixture({ tooltip: { closeDelay: 150 } });

      await userEvent.hover(trigger());
      await expect.poll(() => isShown()).toBe(true);

      await userEvent.hover(content());

      await expect.poll(() => queryContent(), { timeout: 2000 }).toBeNull();
    });

    test('closeOnContentHover={false} behaves like the default', async () => {
      renderFixture({ tooltip: { closeOnContentHover: false, closeDelay: 150 } });

      await userEvent.hover(trigger());
      await expect.poll(() => isShown()).toBe(true);

      await userEvent.hover(content());

      await expect.poll(() => queryContent(), { timeout: 2000 }).toBeNull();
    });
  });

  describe('positioning', () => {
    const cases = [
      ['top', { left: 380, top: 300 - DEFAULT_OFFSET - CONTENT.height }],
      ['bottom', { left: 380, top: 300 + TRIGGER.height + DEFAULT_OFFSET }],
      ['left', { left: 400 - DEFAULT_OFFSET - CONTENT.width, top: 295 }],
      ['right', { left: 400 + TRIGGER.width + DEFAULT_OFFSET, top: 295 }]
    ] as const;

    test.each(cases)(
      'placement="%s" puts the content beside the trigger',
      async (placement, expected) => {
        renderFixture({ content: { placement } });
        await open();

        const box = rect(queryContent()!);

        expect(queryContent()).toHaveAttribute('data-placement', placement);
        expect(box.left).toBeCloseTo(expected.left, 0);
        expect(box.top).toBeCloseTo(expected.top, 0);
        expect(box.width).toBe(CONTENT.width);
        expect(box.height).toBe(CONTENT.height);
      }
    );

    test('defaults to the top placement, centred on the trigger', async () => {
      renderFixture();
      await open();

      expect(queryContent()).toHaveAttribute('data-placement', 'top');
      expect(centerX(rect(queryContent()!))).toBeCloseTo(centerX(rect(triggerElement())), 0);
    });

    test('offset sets the gap between trigger and content', async () => {
      renderFixture({ content: { placement: 'bottom', offset: 24 } });
      await open();

      expect(rect(queryContent()!).top - rect(triggerElement()).bottom).toBeCloseTo(24, 0);
    });

    test('offset={0} places the content flush against the trigger', async () => {
      renderFixture({ content: { placement: 'right', offset: 0 } });
      await open();

      expect(rect(queryContent()!).left).toBeCloseTo(rect(triggerElement()).right, 0);
    });

    const flips = [
      ['top', 'bottom', { left: 400, top: 10 }],
      ['bottom', 'top', { left: 400, top: 660 }],
      ['left', 'right', { left: 10, top: 300 }],
      ['right', 'left', { left: 910, top: 300 }]
    ] as const;

    knownPopperBug.each(flips)(
      'flips from %s to %s when there is no room',
      async (placement, flipped, position) => {
        renderFixture({ content: { placement }, position });
        await open();

        const box = rect(queryContent()!);

        expect(queryContent()).toHaveAttribute('data-placement', flipped);
        expect(box.left).toBeGreaterThanOrEqual(0);
        expect(box.top).toBeGreaterThanOrEqual(0);
        expect(box.right).toBeLessThanOrEqual(1000);
        expect(box.bottom).toBeLessThanOrEqual(700);
      }
    );

    test('shifts along the edge to stay inside the viewport', async () => {
      renderFixture({ position: { left: 5, top: 300 } });
      await open();

      const box = rect(queryContent()!);

      // Centred it would start at x = -15; shift keeps it on screen, still above.
      expect(queryContent()).toHaveAttribute('data-placement', 'top');
      expect(box.left).toBeGreaterThanOrEqual(0);
      expect(box.bottom).toBeLessThanOrEqual(rect(triggerElement()).top);
    });

    test('shifts back in at the right edge', async () => {
      renderFixture({ position: { left: 915, top: 300 } });
      await open();

      expect(rect(queryContent()!).right).toBeLessThanOrEqual(1000);
    });

    knownPopperBug.each(['top', 'bottom', 'left', 'right'] as const)(
      'placement="%s" never covers the trigger, even at the viewport edge',
      async (placement) => {
        const position = {
          top: { left: 400, top: 10 },
          bottom: { left: 400, top: 660 },
          left: { left: 10, top: 300 },
          right: { left: 910, top: 300 }
        }[placement];

        renderFixture({ content: { placement }, position });
        await open();

        const tip = rect(queryContent()!);
        const target = rect(triggerElement());
        const overlaps =
          tip.left < target.right &&
          tip.right > target.left &&
          tip.top < target.bottom &&
          tip.bottom > target.top;

        expect(overlaps).toBe(false);
      }
    );

    knownPopperBug('keeps the offset gap after flipping', async () => {
      renderFixture({
        content: { placement: 'top', offset: 12 },
        position: { left: 400, top: 10 }
      });
      await open();

      expect(queryContent()).toHaveAttribute('data-placement', 'bottom');
      expect(rect(queryContent()!).top - rect(triggerElement()).bottom).toBeCloseTo(12, 0);
    });

    describe('arrow', () => {
      test.each(['top', 'bottom'] as const)(
        'placement="%s": arrow is centred on the trigger horizontally',
        async (placement) => {
          renderFixture({ content: { placement } });
          await open();

          await expect
            .poll(() => Math.abs(centerX(rect(queryArrow()!)) - centerX(rect(triggerElement()))))
            .toBeLessThanOrEqual(1);
        }
      );

      test.each(['left', 'right'] as const)(
        'placement="%s": arrow is centred on the trigger vertically',
        async (placement) => {
          renderFixture({ content: { placement } });
          await open();

          await expect
            .poll(() => Math.abs(centerY(rect(queryArrow()!)) - centerY(rect(triggerElement()))))
            .toBeLessThanOrEqual(1);
        }
      );

      test('sits on the side of the content that faces the trigger', async () => {
        renderFixture({ content: { placement: 'top' } });
        await open();

        await expect
          .poll(() => Math.abs(rect(queryArrow()!).top - rect(queryContent()!).bottom))
          .toBeLessThanOrEqual(1);
        expect(queryArrow()).toHaveAttribute('data-placement', 'top');
      });

      knownPopperBug('follows the flipped placement', async () => {
        renderFixture({ content: { placement: 'top' }, position: { left: 400, top: 10 } });
        await open();

        await expect.poll(() => queryArrow()?.getAttribute('data-placement')).toBe('bottom');
        await expect
          .poll(() => Math.abs(rect(queryArrow()!).bottom - rect(queryContent()!).top))
          .toBeLessThanOrEqual(1);
      });

      test('still points at the trigger when the content is shifted', async () => {
        renderFixture({ position: { left: 5, top: 300 } });
        await open();

        await expect
          .poll(() => Math.abs(centerX(rect(queryArrow()!)) - centerX(rect(triggerElement()))))
          .toBeLessThanOrEqual(1);
      });
    });

    describe('updates while open', () => {
      knownPopperBug('follows the trigger when it moves', async () => {
        renderFixture();

        // Opened from the keyboard so the pointer is not left behind by the move.
        await userEvent.keyboard('{Tab}');
        await expect.poll(() => isShown()).toBe(true);

        const before = rect(queryContent()!).left;
        triggerElement().style.left = '520px';

        await expect.poll(() => Math.round(rect(queryContent()!).left - before)).toBe(120);
        expect(centerX(rect(queryContent()!))).toBeCloseTo(centerX(rect(triggerElement())), 0);
      });

      knownPopperBug('follows the trigger when content above it pushes it down', async () => {
        const view = render(
          <>
            <div data-testid="spacer" style={{ height: 100 }} />
            <Tooltip delay={0} closeDelay={50}>
              <Tooltip.Trigger>
                <button
                  type="button"
                  data-testid="tip-trigger"
                  style={{ marginLeft: 400, ...TRIGGER }}
                >
                  tip
                </button>
              </Tooltip.Trigger>
              <Tooltip.Content data-testid="tip-content" style={{ margin: 0, ...CONTENT }}>
                Tip content
              </Tooltip.Content>
            </Tooltip>
          </>
        );

        await userEvent.keyboard('{Tab}');
        await expect.poll(() => isShown()).toBe(true);

        view.getByTestId('spacer').style.height = '260px';

        await expect
          .poll(() => Math.round(rect(triggerElement()).top - rect(queryContent()!).bottom))
          .toBe(DEFAULT_OFFSET);
      });

      test('stays attached to the trigger while the page scrolls', async () => {
        document.body.style.height = '3000px';
        renderFixture({ position: { left: 400, top: 500 } });
        await open();

        window.scrollTo(0, 200);

        await expect.poll(() => rect(triggerElement()).top).toBeCloseTo(300, 0);
        await expect
          .poll(() => rect(triggerElement()).top - rect(queryContent()!).bottom)
          .toBeCloseTo(DEFAULT_OFFSET, 0);
      });

      knownPopperBug(
        'is placed correctly on a page that is already scrolled far down',
        async () => {
          document.body.style.height = '6000px';
          renderFixture({ position: { left: 400, top: 3300 } });
          window.scrollTo(0, 3000);
          await expect.poll(() => Math.round(rect(triggerElement()).top)).toBe(300);

          await open();

          // Same result as the unscrolled case: above the trigger, centred, with the gap.
          expect(queryContent()).toHaveAttribute('data-placement', 'top');
          expect(rect(triggerElement()).top - rect(queryContent()!).bottom).toBeCloseTo(
            DEFAULT_OFFSET,
            0
          );
          expect(centerX(rect(queryContent()!))).toBeCloseTo(centerX(rect(triggerElement())), 0);
        }
      );

      knownPopperBug('flips when scrolling removes the room above', async () => {
        document.body.style.height = '3000px';
        renderFixture({ position: { left: 400, top: 500 } });
        await open();

        expect(queryContent()).toHaveAttribute('data-placement', 'top');

        window.scrollTo(0, 480);

        await expect.poll(() => queryContent()?.getAttribute('data-placement')).toBe('bottom');
      });

      knownPopperBug('flips when the viewport shrinks', async () => {
        renderFixture({ content: { placement: 'right' }, position: { left: 700, top: 300 } });
        await open();

        expect(queryContent()).toHaveAttribute('data-placement', 'right');

        await page.viewport(860, 700);

        await expect.poll(() => queryContent()?.getAttribute('data-placement')).toBe('left');
      });

      test('reopens in the right place after the trigger moved while closed', async () => {
        renderFixture();
        await open();
        await moveAway();
        await expect.poll(() => queryContent()).toBeNull();

        triggerElement().style.left = '150px';
        triggerElement().style.top = '450px';
        await open();

        expect(centerX(rect(queryContent()!))).toBeCloseTo(centerX(rect(triggerElement())), 0);
        expect(rect(triggerElement()).top - rect(queryContent()!).bottom).toBeCloseTo(
          DEFAULT_OFFSET,
          0
        );
      });
    });

    describe('trigger out of view', () => {
      // Firefox makes a scrolling box focusable itself, so one Tab is not
      // always enough to reach the trigger inside it.
      async function tabToTrigger(): Promise<void> {
        for (
          let presses = 0;
          presses < 4 && document.activeElement !== triggerElement();
          presses++
        ) {
          await userEvent.keyboard('{Tab}');
        }

        expect(triggerElement()).toHaveFocus();
      }

      function renderInScroller() {
        return render(
          <>
            <div
              data-testid="scroller"
              style={{
                position: 'absolute',
                left: 200,
                top: 200,
                width: 400,
                height: 200,
                overflow: 'auto'
              }}
            >
              <div style={{ height: 1000, paddingTop: 80 }}>
                <Tooltip delay={0} closeDelay={50}>
                  <Tooltip.Trigger>
                    <button
                      type="button"
                      data-testid="tip-trigger"
                      style={{ ...TRIGGER, padding: 0 }}
                    >
                      tip
                    </button>
                  </Tooltip.Trigger>
                  <Tooltip.Content
                    data-testid="tip-content"
                    placement="right"
                    style={{ margin: 0, padding: 0, ...CONTENT }}
                  >
                    Tip content
                  </Tooltip.Content>
                </Tooltip>
              </div>
            </div>
            <Elsewhere />
          </>
        );
      }

      test('hides when the trigger scrolls out of a scrolling box, and returns with it', async () => {
        const view = renderInScroller();
        const scroller = view.getByTestId('scroller');

        await tabToTrigger();
        await expect.poll(() => isShown()).toBe(true);

        scroller.scrollTop = 400;

        await expect.poll(() => queryContent()?.style.visibility).toBe('hidden');
        expect(queryContent()).toHaveAttribute('data-reference-hidden', 'true');
        expect(isShown()).toBe(false);

        scroller.scrollTop = 0;

        await expect.poll(() => isShown()).toBe(true);
        expect(queryContent()).not.toHaveAttribute('data-reference-hidden');
      });

      test('stays visible while the trigger is only partly scrolled out', async () => {
        const view = renderInScroller();
        const scroller = view.getByTestId('scroller');

        await tabToTrigger();
        await expect.poll(() => isShown()).toBe(true);

        // The trigger is 30px tall and starts 80px down: 95px leaves half of it showing.
        scroller.scrollTop = 95;
        await sleep(300);

        expect(isShown()).toBe(true);
        expect(rect(queryContent()!).left).toBeCloseTo(
          rect(triggerElement()).right + DEFAULT_OFFSET,
          0
        );
      });

      test('follows the trigger while the box scrolls', async () => {
        const view = renderInScroller();
        const scroller = view.getByTestId('scroller');

        await tabToTrigger();
        await expect.poll(() => isShown()).toBe(true);

        scroller.scrollTop = 40;

        await expect
          .poll(() => Math.round(centerY(rect(queryContent()!)) - centerY(rect(triggerElement()))))
          .toBe(0);
      });

      test('hides when the trigger scrolls off the page', async () => {
        document.body.style.height = '3000px';
        renderFixture({ position: { left: 400, top: 300 } });

        await userEvent.keyboard('{Tab}');
        await expect.poll(() => isShown()).toBe(true);

        window.scrollTo(0, 1500);

        await expect.poll(() => queryContent()?.style.visibility).toBe('hidden');

        window.scrollTo(0, 0);

        await expect.poll(() => isShown()).toBe(true);
      });

      test('is not hidden for a trigger with no scrolling ancestor', async () => {
        renderFixture();
        await open();

        expect(queryContent()).not.toHaveAttribute('data-reference-hidden');
      });
    });

    describe('flip and hide together', () => {
      // A trigger inside a scrolling box whose position on the page is given,
      // so the box can sit against an edge of the viewport.
      function renderScrollerAt(
        box: { left: number; top: number },
        placement: 'top' | 'bottom' | 'left' | 'right'
      ) {
        return render(
          <>
            <div
              data-testid="scroller"
              style={{
                position: 'absolute',
                width: 400,
                height: 200,
                overflow: 'auto',
                ...box
              }}
            >
              <div style={{ height: 1000, paddingTop: 20, paddingLeft: 150 }}>
                <Tooltip delay={0} closeDelay={50}>
                  <Tooltip.Trigger>
                    <button
                      type="button"
                      data-testid="tip-trigger"
                      style={{ ...TRIGGER, padding: 0 }}
                    >
                      tip
                    </button>
                  </Tooltip.Trigger>
                  <Tooltip.Content
                    data-testid="tip-content"
                    placement={placement}
                    style={{ margin: 0, padding: 0, ...CONTENT }}
                  >
                    Tip content
                  </Tooltip.Content>
                </Tooltip>
              </div>
            </div>
            <Elsewhere />
          </>
        );
      }

      async function tabToTrigger(): Promise<void> {
        for (
          let presses = 0;
          presses < 4 && document.activeElement !== triggerElement();
          presses++
        ) {
          await userEvent.keyboard('{Tab}');
        }

        expect(triggerElement()).toHaveFocus();
      }

      const placementOf = (): string | null | undefined =>
        queryContent()?.getAttribute('data-placement');

      const isHidden = (): boolean => queryContent()?.style.visibility === 'hidden';

      test('a flipped tooltip is not hidden while its trigger is in view', async () => {
        // The box is at the top of the viewport, so "top" has no room and flips.
        renderScrollerAt({ left: 300, top: 0 }, 'top');
        await tabToTrigger();

        await expect.poll(() => isShown()).toBe(true);
        expect(placementOf()).toBe('bottom');
        expect(queryContent()).not.toHaveAttribute('data-reference-hidden');
        expect(rect(queryContent()!).top).toBeCloseTo(
          rect(triggerElement()).bottom + DEFAULT_OFFSET,
          0
        );
      });

      test('a flipped tooltip hides when its trigger scrolls out of the box', async () => {
        const view = renderScrollerAt({ left: 300, top: 0 }, 'top');
        await tabToTrigger();
        await expect.poll(() => placementOf()).toBe('bottom');

        view.getByTestId('scroller').scrollTop = 300;

        await expect.poll(() => isHidden()).toBe(true);
        expect(queryContent()).toHaveAttribute('data-reference-hidden', 'true');
      });

      test('comes back in the flipped placement when the trigger scrolls back', async () => {
        const view = renderScrollerAt({ left: 300, top: 0 }, 'top');
        const scroller = view.getByTestId('scroller');

        await tabToTrigger();
        await expect.poll(() => placementOf()).toBe('bottom');

        scroller.scrollTop = 300;
        await expect.poll(() => isHidden()).toBe(true);

        scroller.scrollTop = 0;

        await expect.poll(() => isShown()).toBe(true);
        expect(placementOf()).toBe('bottom');
        expect(rect(queryContent()!).top).toBeCloseTo(
          rect(triggerElement()).bottom + DEFAULT_OFFSET,
          0
        );
      });

      test('flips back once scrolling gives the requested side room again', async () => {
        // In the middle of the page there is room above only after the trigger
        // has moved down inside the viewport.
        document.body.style.height = '3000px';
        renderFixture({ position: { left: 400, top: 500 }, content: { placement: 'top' } });

        await userEvent.keyboard('{Tab}');
        await expect.poll(() => isShown()).toBe(true);
        expect(placementOf()).toBe('top');

        // The trigger is now 20px from the top of the viewport: no room above.
        window.scrollTo(0, 480);
        await expect.poll(() => placementOf()).toBe('bottom');
        expect(isHidden()).toBe(false);

        // Scrolled away entirely: hidden.
        window.scrollTo(0, 1500);
        await expect.poll(() => isHidden()).toBe(true);

        // Back where there is room above: shown, and on top again.
        window.scrollTo(0, 0);
        await expect.poll(() => isShown()).toBe(true);
        await expect.poll(() => placementOf()).toBe('top');
      });

      test('stays hidden, not flipped into view, while the trigger is clipped', async () => {
        const view = renderScrollerAt({ left: 300, top: 250 }, 'bottom');
        await tabToTrigger();
        await expect.poll(() => isShown()).toBe(true);

        view.getByTestId('scroller').scrollTop = 300;
        await expect.poll(() => isHidden()).toBe(true);
        await sleep(300);

        // Flipping must not bring a tooltip back for a trigger nobody can see.
        expect(isHidden()).toBe(true);
        expect(isShown()).toBe(false);
      });

      test.each([
        ['left', 'right', { left: 0, top: 250 }],
        ['right', 'left', { left: 600, top: 250 }]
      ] as const)(
        'a tooltip flipped from %s to %s also hides and returns',
        async (placement, flipped, box) => {
          const view = renderScrollerAt(box, placement);
          const scroller = view.getByTestId('scroller');

          // Push the trigger against the side that has no room.
          triggerElement().style.marginLeft = placement === 'left' ? '-150px' : '170px';

          await tabToTrigger();
          await expect.poll(() => isShown()).toBe(true);
          await expect.poll(() => placementOf()).toBe(flipped);

          scroller.scrollTop = 300;
          await expect.poll(() => isHidden()).toBe(true);

          scroller.scrollTop = 0;
          await expect.poll(() => isShown()).toBe(true);
          expect(placementOf()).toBe(flipped);
        }
      );

      test('hiding does not close the tooltip', async () => {
        const onOpenChange = vi.fn();
        const view = render(
          <>
            <div
              data-testid="scroller"
              style={{
                position: 'absolute',
                left: 300,
                top: 250,
                width: 400,
                height: 200,
                overflow: 'auto'
              }}
            >
              <div style={{ height: 1000, paddingTop: 20 }}>
                <Tooltip delay={0} closeDelay={50} onOpenChange={onOpenChange}>
                  <Tooltip.Trigger>
                    <button
                      type="button"
                      data-testid="tip-trigger"
                      style={{ ...TRIGGER, padding: 0 }}
                    >
                      tip
                    </button>
                  </Tooltip.Trigger>
                  <Tooltip.Content data-testid="tip-content" style={{ margin: 0, ...CONTENT }}>
                    Tip content
                  </Tooltip.Content>
                </Tooltip>
              </div>
            </div>
            <Elsewhere />
          </>
        );

        await tabToTrigger();
        await expect.poll(() => isShown()).toBe(true);
        onOpenChange.mockClear();

        view.getByTestId('scroller').scrollTop = 300;
        await expect.poll(() => isHidden()).toBe(true);

        // Still open as far as state is concerned, and still described by the trigger.
        expect(onOpenChange).not.toHaveBeenCalledWith(false);
        expect(queryContent()).toHaveAttribute('data-open', 'true');
        expect(triggerElement()).toHaveAttribute('aria-describedby', queryContent()!.id);
      });
    });
  });
});
