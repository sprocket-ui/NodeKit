---
'@sprocketui-react/tooltip': major
---

The tooltip's open state now comes from `useHoverGroup` in `@necto-react/hooks`, so only one tooltip is open at a time and moving between triggers skips the open delay.

Breaking changes:

- `useTooltipTriggerState` and the `UseTooltipTriggerStateReturn` type are removed. `useTooltipTrigger` owns the state: its signature is now `useTooltipTrigger(props, ref, isContentHoveredRef?)`, without the state argument, and it returns `isOpen`, `open` and `close` alongside `triggerProps` and `tooltipProps`.

The trigger element carries `data-necto-hover-group="sprocket:tooltip"`.
