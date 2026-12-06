/**
 * Copyright (c) Corinvo, LLC. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

/** Options for usePopoverTrigger hook. */
export interface UsePopoverTriggerOptions {
  trigger?: 'press' | 'hover';

  /** Delay in ms before a hover popover opens. @default 200 */
  delay?: number;

  /** Delay in ms before a hover popover closes. @default 150 */
  closeDelay?: number;

  /** Whether the trigger is disabled. A disabled trigger does not open the popover. @default false */
  isDisabled?: boolean;

  /** Controlled open state. */
  isOpen?: boolean;

  /** Default open state (uncontrolled). @default false */
  defaultOpen?: boolean;

  /** Callback when the open state changes. */
  onOpenChange?: (isOpen: boolean) => void;
}

/** Return value from usePopoverTrigger hook. */
export type UsePopoverTriggerReturn = Readonly<{
  /** Props to spread on the trigger element. */
  triggerProps: Record<string, any>;

  /** Props to spread on the popover content element: its id, and for a hover popover the handlers that keep it open. */
  popoverProps: Record<string, any>;

  /** Whether the popover is currently open. */
  isOpen: boolean;

  /** Open the popover. */
  open: () => void;

  /** Close the popover. */
  close: () => void;

  /** Open the popover if it is closed, and close it if it is open. */
  toggle: () => void;
}>;
