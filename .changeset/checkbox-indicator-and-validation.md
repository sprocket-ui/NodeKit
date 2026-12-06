---
'@sprocketui-react/checkbox': minor
'@sprocketui-types/checkbox': minor
---

Added `Checkbox.Indicator` and the `useCheckbox` hook, and a README.

Fixed the browser's native validation message appearing away from the checkbox: the hidden input is now placed over the visible box when it is reported invalid, so the message points at it.

The types package now exports `CheckboxOptions` with its fields and `CheckboxGroupOptions`.
