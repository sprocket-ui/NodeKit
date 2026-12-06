---
'@sprocketui-react/tabs': major
---

Tabs now run on `useCollectionNavigation` from `@necto-react/hooks` 3, and several exports changed.

Breaking changes:

- The selection indicator's CSS variables are renamed from `--sprocketui-selection-indicator-*` to `--sprocket-selection-indicator-*`.
- `TabsState` no longer has `setFocusedKey`. It has `getItemProps(value)`, which returns the key, tab order and focus handler for a tab.

Fixes:

- Arrow keys now change which tab is shown as selected inside `Tabs`, not only which one has focus.
- A tab whose `value` is a number is selected and reported as that number when reached with the arrow keys.
