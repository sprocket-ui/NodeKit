/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import '@testing-library/jest-dom';

import { createRef, useState } from 'react';
import { Steps } from '@sprocketui-react/progress';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, test, vi } from 'vite-plus/test';

import type { ReactElement } from 'react';
import type { StepsProps } from '@sprocketui-react/progress';

const NAMES = ['Cart', 'Shipping', 'Payment', 'Review'];

// A four-step list like a checkout, with every part in each step.
function Checkout(props: Omit<StepsProps, 'children'>): ReactElement {
  return (
    <Steps aria-label="Checkout" {...props}>
      {NAMES.map((name) => (
        <Steps.Item key={name} data-testid={`item-${name}`}>
          <Steps.Indicator data-testid={`indicator-${name}`} />
          <Steps.Content data-testid={`content-${name}`}>
            <Steps.Title data-testid={`title-${name}`}>{name}</Steps.Title>
            <Steps.Description data-testid={`description-${name}`}>About {name}</Steps.Description>
          </Steps.Content>
          <Steps.Separator data-testid={`separator-${name}`} />
        </Steps.Item>
      ))}
    </Steps>
  );
}

const states = (): Array<string | null> =>
  NAMES.map((name) => screen.getByTestId(`item-${name}`).getAttribute('data-sprocket-state'));

describe('Sprocket UI - Steps', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('rendering', () => {
    test('renders an ordered list with one list item per step', () => {
      render(<Checkout />);

      const list = screen.getByRole('list', { name: 'Checkout' });

      expect(list.tagName).toBe('OL');
      expect(screen.getAllByRole('listitem')).toHaveLength(4);
      expect(list).toHaveAttribute('data-orientation', 'horizontal');
    });

    test('Steps.Root is the same component', () => {
      render(
        <Steps.Root aria-label="Checkout" defaultValue={1}>
          <Steps.Item>One</Steps.Item>
          <Steps.Item>Two</Steps.Item>
        </Steps.Root>
      );

      expect(screen.getByText('Two')).toHaveAttribute('aria-current', 'step');
    });

    test('renders custom elements through "as"', () => {
      render(
        <Steps as="div" data-testid="root">
          <Steps.Item as="section" data-testid="item">
            <Steps.Indicator as="b" data-testid="indicator" />
            <Steps.Title as="h3">Cart</Steps.Title>
          </Steps.Item>
        </Steps>
      );

      expect(screen.getByTestId('root').tagName).toBe('DIV');
      expect(screen.getByTestId('item').tagName).toBe('SECTION');
      expect(screen.getByTestId('indicator').tagName).toBe('B');
      expect(screen.getByRole('heading', { name: 'Cart' })).toBeInTheDocument();
    });

    test('forwards refs, ids, class names and data attributes', () => {
      const rootRef = createRef<HTMLElement>();
      const itemRef = createRef<HTMLElement>();

      render(
        <Steps ref={rootRef} id="steps" className="steps" data-kind="checkout">
          <Steps.Item ref={itemRef} id="first" className="step">
            Cart
          </Steps.Item>
        </Steps>
      );

      expect(rootRef.current).toHaveAttribute('id', 'steps');
      expect(rootRef.current).toHaveClass('steps');
      expect(rootRef.current).toHaveAttribute('data-kind', 'checkout');
      expect(itemRef.current).toHaveAttribute('id', 'first');
      expect(itemRef.current).toHaveClass('step');
    });

    test('sets the orientation on the list and on every part', () => {
      render(<Checkout orientation="vertical" />);

      expect(screen.getByRole('list')).toHaveAttribute('data-orientation', 'vertical');
      expect(screen.getByTestId('item-Cart')).toHaveAttribute('data-orientation', 'vertical');
      expect(screen.getByTestId('separator-Cart')).toHaveAttribute('data-orientation', 'vertical');
    });
  });

  describe('step state', () => {
    test('starts on the first step by default', () => {
      render(<Checkout />);

      expect(states()).toEqual(['current', 'upcoming', 'upcoming', 'upcoming']);
    });

    test('marks steps before the current one complete and later ones upcoming', () => {
      render(<Checkout value={2} />);

      expect(states()).toEqual(['complete', 'complete', 'current', 'upcoming']);

      expect(screen.getByTestId('item-Cart')).toHaveAttribute('data-complete', 'true');
      expect(screen.getByTestId('item-Payment')).toHaveAttribute('data-current', 'true');
      expect(screen.getByTestId('item-Review')).toHaveAttribute('data-upcoming', 'true');
      expect(screen.getByTestId('item-Cart')).not.toHaveAttribute('data-current');
    });

    test('only the current step has aria-current', () => {
      render(<Checkout value={2} />);

      expect(screen.getByTestId('item-Payment')).toHaveAttribute('aria-current', 'step');

      for (const name of ['Cart', 'Shipping', 'Review']) {
        expect(screen.getByTestId(`item-${name}`)).not.toHaveAttribute('aria-current');
      }
    });

    test('marks the first and last steps and gives each its index', () => {
      render(<Checkout />);

      expect(screen.getByTestId('item-Cart')).toHaveAttribute('data-first', 'true');
      expect(screen.getByTestId('item-Review')).toHaveAttribute('data-last', 'true');
      expect(screen.getByTestId('item-Shipping')).not.toHaveAttribute('data-first');
      expect(screen.getByTestId('item-Shipping')).not.toHaveAttribute('data-last');
      expect(screen.getByTestId('item-Payment')).toHaveAttribute('data-index', '2');
    });

    test('a value equal to the number of steps completes every step', () => {
      render(<Checkout value={4} />);

      expect(states()).toEqual(['complete', 'complete', 'complete', 'complete']);
      expect(screen.getByRole('list')).toHaveAttribute('data-complete', 'true');
      expect(screen.getByRole('list')).toHaveAttribute('data-sprocket-state', 'complete');
    });

    test('keeps the value within the number of steps', () => {
      const { rerender } = render(<Checkout value={99} />);

      expect(states()).toEqual(['complete', 'complete', 'complete', 'complete']);

      rerender(<Checkout value={-3} />);

      expect(states()).toEqual(['current', 'upcoming', 'upcoming', 'upcoming']);
      expect(screen.getByRole('list')).not.toHaveAttribute('data-complete');
    });

    test('follows a controlled value', () => {
      const { rerender } = render(<Checkout value={0} />);

      rerender(<Checkout value={3} />);

      expect(states()).toEqual(['complete', 'complete', 'complete', 'current']);
    });

    test('passes the state to every part of a step', () => {
      render(<Checkout value={1} />);

      for (const part of ['indicator', 'content', 'title', 'description', 'separator']) {
        expect(screen.getByTestId(`${part}-Cart`)).toHaveAttribute(
          'data-sprocket-state',
          'complete'
        );
        expect(screen.getByTestId(`${part}-Cart`)).toHaveAttribute('data-complete', 'true');
        expect(screen.getByTestId(`${part}-Shipping`)).toHaveAttribute('data-current', 'true');
        expect(screen.getByTestId(`${part}-Payment`)).toHaveAttribute('data-upcoming', 'true');
      }
    });
  });

  describe('children', () => {
    test('numbers steps inside fragments and arrays in order', () => {
      render(
        <Steps value={2}>
          <Steps.Item>One</Steps.Item>
          <>
            <Steps.Item>Two</Steps.Item>
            <>
              <Steps.Item>Three</Steps.Item>
            </>
          </>
          {['Four', 'Five'].map((name) => (
            <Steps.Item key={name}>{name}</Steps.Item>
          ))}
        </Steps>
      );

      expect(
        screen.getAllByRole('listitem').map((item) => item.getAttribute('data-index'))
      ).toEqual(['0', '1', '2', '3', '4']);
      expect(screen.getByText('Three')).toHaveAttribute('aria-current', 'step');
      expect(screen.getByText('Five')).toHaveAttribute('data-last', 'true');
    });

    test('skips empty children when numbering', () => {
      const showShipping: boolean = false;

      render(
        <Steps value={1}>
          <Steps.Item>Cart</Steps.Item>
          {showShipping && <Steps.Item>Shipping</Steps.Item>}
          {null}
          <Steps.Item>Payment</Steps.Item>
        </Steps>
      );

      expect(screen.getAllByRole('listitem')).toHaveLength(2);
      expect(screen.getByText('Payment')).toHaveAttribute('aria-current', 'step');
      expect(screen.getByText('Payment')).toHaveAttribute('data-last', 'true');
    });

    test('a step wrapped in another component keeps its place', () => {
      const Wrapped = ({ name }: { name: string }): ReactElement => <Steps.Item>{name}</Steps.Item>;

      render(
        <Steps value={1}>
          <Wrapped name="Cart" />
          <Wrapped name="Shipping" />
        </Steps>
      );

      expect(screen.getByText('Cart')).toHaveAttribute('data-sprocket-state', 'complete');
      expect(screen.getByText('Shipping')).toHaveAttribute('data-sprocket-state', 'current');
    });

    test('renumbers when a step is added', () => {
      const { rerender } = render(
        <Steps value={1}>
          <Steps.Item key="a">Cart</Steps.Item>
          <Steps.Item key="c">Payment</Steps.Item>
        </Steps>
      );

      expect(screen.getByText('Payment')).toHaveAttribute('aria-current', 'step');

      rerender(
        <Steps value={1}>
          <Steps.Item key="a">Cart</Steps.Item>
          <Steps.Item key="b">Shipping</Steps.Item>
          <Steps.Item key="c">Payment</Steps.Item>
        </Steps>
      );

      expect(screen.getByText('Shipping')).toHaveAttribute('aria-current', 'step');
      expect(screen.getByText('Payment')).toHaveAttribute('data-sprocket-state', 'upcoming');
      expect(screen.getByText('Payment')).toHaveAttribute('data-index', '2');
    });
  });

  describe('parts', () => {
    test('the indicator shows the number of the step by default', () => {
      render(<Checkout />);

      expect(NAMES.map((name) => screen.getByTestId(`indicator-${name}`).textContent)).toEqual([
        '1',
        '2',
        '3',
        '4'
      ]);
    });

    test('the indicator renders its own children when given', () => {
      render(
        <Steps value={1}>
          <Steps.Item>
            <Steps.Indicator data-testid="first">
              {({ isComplete, step }) => (isComplete ? 'done' : step)}
            </Steps.Indicator>
          </Steps.Item>
          <Steps.Item>
            <Steps.Indicator data-testid="second">
              {({ isComplete, step }) => (isComplete ? 'done' : step)}
            </Steps.Indicator>
          </Steps.Item>
          <Steps.Item>
            <Steps.Indicator data-testid="third">★</Steps.Indicator>
          </Steps.Item>
        </Steps>
      );

      expect(screen.getByTestId('first')).toHaveTextContent('done');
      expect(screen.getByTestId('second')).toHaveTextContent('2');
      expect(screen.getByTestId('third')).toHaveTextContent('★');
    });

    test('the indicator and separator are hidden from assistive technology', () => {
      render(<Checkout />);

      expect(screen.getByTestId('indicator-Cart')).toHaveAttribute('aria-hidden', 'true');
      expect(screen.getByTestId('separator-Cart')).toHaveAttribute('aria-hidden', 'true');
      expect(screen.getByTestId('title-Cart')).not.toHaveAttribute('aria-hidden');
    });

    test('the separator is left out of the last step', () => {
      render(<Checkout />);

      expect(screen.getByTestId('separator-Payment')).toBeInTheDocument();
      expect(screen.queryByTestId('separator-Review')).not.toBeInTheDocument();
    });

    test('forceMount keeps the separator of the last step', () => {
      render(
        <Steps>
          <Steps.Item>
            <Steps.Separator forceMount data-testid="separator" />
          </Steps.Item>
        </Steps>
      );

      expect(screen.getByTestId('separator')).toBeInTheDocument();
    });

    test('the separator after a complete step is marked complete', () => {
      render(<Checkout value={2} />);

      expect(screen.getByTestId('separator-Cart')).toHaveAttribute('data-complete', 'true');
      expect(screen.getByTestId('separator-Shipping')).toHaveAttribute('data-complete', 'true');
      expect(screen.getByTestId('separator-Payment')).not.toHaveAttribute('data-complete');
    });

    test('an item passes its state to class name and children functions', () => {
      render(
        <Steps value={1}>
          <Steps.Item className={({ status }) => `step ${status}`}>
            {({ step, isFirst, isLast }) => `${step} ${String(isFirst)} ${String(isLast)}`}
          </Steps.Item>
          <Steps.Item className={({ status }) => `step ${status}`}>
            {({ step, isFirst, isLast }) => `${step} ${String(isFirst)} ${String(isLast)}`}
          </Steps.Item>
        </Steps>
      );

      const [first, second] = screen.getAllByRole('listitem');

      expect(first).toHaveClass('step', 'complete');
      expect(first).toHaveTextContent('1 true false');
      expect(second).toHaveClass('step', 'current');
      expect(second).toHaveTextContent('2 false true');
    });

    test('the list passes its state to a class name function', () => {
      render(
        <Checkout
          value={4}
          className={({ value, count, isComplete }) => `v${value} c${count} ${isComplete}`}
        />
      );

      expect(screen.getByRole('list')).toHaveClass('v4', 'c4', 'true');
    });
  });

  describe('completed label', () => {
    const hiddenLabel = (name: string): HTMLElement | null =>
      screen.getByTestId(`item-${name}`).querySelector('[data-necto-visually-hidden]');

    test('adds a label for screen readers to complete steps only', () => {
      render(<Checkout value={2} />);

      expect(hiddenLabel('Cart')).toHaveTextContent('Completed');
      expect(hiddenLabel('Shipping')).toHaveTextContent('Completed');
      expect(hiddenLabel('Payment')).toBeNull();
      expect(hiddenLabel('Review')).toBeNull();
    });

    test('the label is read with the step, after its own text', () => {
      render(
        <Steps value={1}>
          <Steps.Item data-testid="item">Cart</Steps.Item>
          <Steps.Item>Shipping</Steps.Item>
        </Steps>
      );

      expect(screen.getByTestId('item').textContent).toBe('Cart Completed');
    });

    test('the label is hidden from sight but not from assistive technology', () => {
      render(<Checkout value={1} />);

      const hidden = hiddenLabel('Cart') as HTMLElement;
      const box = hidden.getBoundingClientRect();

      expect(box.width).toBeLessThanOrEqual(1);
      expect(box.height).toBeLessThanOrEqual(1);
      expect(hidden).not.toHaveAttribute('aria-hidden');
      expect(hidden).not.toHaveAttribute('hidden');
    });

    test('the label does not change the size of the step', () => {
      const { rerender } = render(<Checkout value={1} completedLabel="" />);
      const before = screen.getByTestId('item-Cart').getBoundingClientRect();

      rerender(<Checkout value={1} completedLabel="Completed" />);

      const after = screen.getByTestId('item-Cart').getBoundingClientRect();

      expect(after.width).toBeCloseTo(before.width, 0);
      expect(after.height).toBeCloseTo(before.height, 0);
    });

    test('appears and goes as the current step moves', () => {
      const { rerender } = render(<Checkout value={0} />);

      expect(hiddenLabel('Cart')).toBeNull();

      rerender(<Checkout value={1} />);
      expect(hiddenLabel('Cart')).toHaveTextContent('Completed');

      rerender(<Checkout value={0} />);
      expect(hiddenLabel('Cart')).toBeNull();
    });

    test('every step has the label once all of them are complete', () => {
      render(<Checkout value={4} />);

      for (const name of NAMES) {
        expect(hiddenLabel(name)).toHaveTextContent('Completed');
      }
    });

    test('uses the label it is given', () => {
      render(<Checkout value={1} completedLabel="Terminé" />);

      expect(hiddenLabel('Cart')).toHaveTextContent('Terminé');
      expect(screen.queryByText('Completed')).not.toBeInTheDocument();
    });

    test('an empty label adds nothing', () => {
      render(<Checkout value={3} completedLabel="" />);

      for (const name of NAMES) {
        expect(hiddenLabel(name)).toBeNull();
      }
    });

    test('the label stays out of the indicator, title and separator', () => {
      render(<Checkout value={1} />);

      expect(screen.getByTestId('indicator-Cart')).toHaveTextContent(/^1$/);
      expect(screen.getByTestId('title-Cart')).toHaveTextContent(/^Cart$/);
      expect(screen.getByTestId('separator-Cart')).toBeEmptyDOMElement();
    });
  });

  describe('changing the step', () => {
    test('an external state drives the steps and can be changed from outside', () => {
      const onChange = vi.fn();

      function Wizard(): ReactElement {
        const [value, set] = useState(0);

        return (
          <>
            <Checkout state={{ value, set }} onChange={onChange} />
            <button onClick={() => set((current) => current + 1)}>Next</button>
          </>
        );
      }

      render(<Wizard />);

      fireEvent.click(screen.getByRole('button', { name: 'Next' }));
      fireEvent.click(screen.getByRole('button', { name: 'Next' }));

      expect(states()).toEqual(['complete', 'complete', 'current', 'upcoming']);
    });

    test('does not change on its own when a step is clicked', () => {
      render(<Checkout />);

      act(() => screen.getByTestId('item-Payment').click());

      expect(states()).toEqual(['current', 'upcoming', 'upcoming', 'upcoming']);
    });
  });

  describe('errors', () => {
    test('SPR0602: throws when it switches between controlled and uncontrolled', () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});

      const { rerender } = render(<Checkout value={1} />);

      expect(() => rerender(<Checkout />)).toThrow(
        '[sprocket-react.progress] SPR0602: Steps changed from controlled to uncontrolled. ' +
          'Use either "value" or "defaultValue" for the lifetime of the component.'
      );
    });

    test('SPR0603: throws when an item is rendered outside Steps', () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});

      expect(() => render(<Steps.Item>Cart</Steps.Item>)).toThrow(
        '[sprocket-react.progress] SPR0603: Steps.Item must be used within Steps component.'
      );
    });

    test.each([
      ['Indicator', Steps.Indicator],
      ['Separator', Steps.Separator],
      ['Content', Steps.Content],
      ['Title', Steps.Title],
      ['Description', Steps.Description]
    ])('SPR0604: throws when Steps.%s is rendered outside an item', (name, Part) => {
      vi.spyOn(console, 'error').mockImplementation(() => {});

      expect(() =>
        render(
          <Steps>
            <Part />
          </Steps>
        )
      ).toThrow(
        `[sprocket-react.progress] SPR0604: Steps.${name} must be used within Steps.Item component.`
      );
    });
  });
});
