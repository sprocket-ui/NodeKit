---
'@sprocketui-react/popover': minor
---

Added the popover. `Popover` holds the open state and renders no element; `Popover.Trigger` makes its child the trigger; `Popover.Content` is the floating dialog, rendered in a portal and positioned against the trigger or an `anchorRef`; `Popover.Close` closes it; `Popover.Arrow` points at the trigger. The `usePopoverTrigger` and `usePopoverContent` hooks are exported for use without the components.

- Opens on press by default, or on hover and keyboard focus with `trigger="hover"`, with `delay` and `closeDelay`. A hover popover stays open while the pointer crosses the gap to the content.
- Twelve placements (`top`, `bottom-start`, `left-end` and so on), with `offset`, `containerPadding` and `arrowPadding`. It flips and shifts to stay in view.
- Closes on Escape and on a press outside; each can be turned off. Focus moves into the content on open and back to the trigger on close.
- `data-sprocket-state` carries `open`, `entering` and `exiting` for CSS animation, and the content exposes `--sprocket-popover-transform-origin`, `--sprocket-popover-trigger-width` and `--sprocket-popover-trigger-height`.
- The trigger and close button use `onClick`, so they work with any element or component that forwards it, including the Sprocket `Button`.
