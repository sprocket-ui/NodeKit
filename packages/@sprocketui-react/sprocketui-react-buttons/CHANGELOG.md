# @sprocketui-react/button

## 1.2.25

### Patch Changes

- a821257: Updated `@necto-react/hooks` to 3.2.1, so presses, hovers and tooltips work on elements inside an iframe. Before, clicking a tab or button in an iframe did nothing, and a tooltip opened in an iframe could stay open after the pointer left.

## 1.2.24

### Patch Changes

- bf0d49b: Default options are now filled in with `mergeDefaults` from `@necto/mergers` in place of `defu`, which is no longer a dependency. Input and label gained `hooks`, `components` and `contexts` index files; the exported names are unchanged.
- Updated dependencies [bf0d49b]
  - @sprocketui-types/buttons@1.1.1

## 1.2.23

### Patch Changes

- Internal refactor — removed the internal `shared` workspace package and distributed its two responsibilities to more appropriate homes:

  - `ANCHOR_ELEMENT_PROPS` (React-cased anchor attributes) now comes from `@necto/constants` as `ANCHOR.PROPS` — centralized with other web platform data, auto-updates with spec
  - `ALLOWED_EXTERNAL_PROPS` is now per-component — each hook owns its own scoped list (`useButton`, `useInput`, `useLabel`, `useProgressBar`). Labels no longer expose form-submission attrs, progress bars no longer expose `value`, etc. — each forwards only the attributes it semantically supports
  - `ALLOWED_INPUT_LABELABLE_PROPS` moved into `@sprocketui-react/input`'s own constants
  - `buildInternalIdentifier` helper replaced by a 1-line template: `` `__sprocket:=[${NAME.toLowerCase()}]` `` — no need for a utility to wrap one native method call
  - `ALLOWED_BUTTON_LABELABLE_PROPS` was unused and has been deleted

  Also migrated from `@necto-react/helpers` (deprecated, dissolved in `@necto-react/hooks@2.17.0`) to `@necto/dom`'s `filterDOMProps`, with the option rename `extraAllowedProps` → `additionalAllowedProps`.

  Generated class names and forwarded DOM props are byte-for-byte identical to the previous release — this is an internal cleanup with no public API change. No action required from consumers.

## 1.2.22

### Patch Changes

- 8993760: Update necto dependencies to latest versions

## 1.2.21

### Patch Changes

- 0f09991: Update all `@necto/*` and `@necto-react/*` dependencies to latest versions. Includes SSR compatibility fix from `@necto/dom@1.7.3` which guards all `document` and `window` references for server-side rendering environments.

## 1.2.20

### Patch Changes

- Replaced React useState with useLocalState from @necto-react/state

## 1.2.19

### Patch Changes

- Update necto hooks to fix SSR hydration mismatch

## 1.2.18

### Patch Changes

- Update necto dependencies to latest versions

## 1.2.17

### Patch Changes

- Update necto deps with SSR-safe document guards

## 1.2.16

### Patch Changes

- Update necto dependencies to versions with workspace:\* fix

## 1.2.15

### Patch Changes

- Update @necto-react/components to 1.4.12 with proper dependency resolution

## 1.2.14

### Patch Changes

- Update necto dependencies to latest versions

## 1.2.13

### Patch Changes

- Update @necto-react/components to 1.4.10 with workspace:\* fix

## 1.2.12

### Patch Changes

- Update @necto-react/components to 1.4.9 with SSR-safe style injection fix

## 1.2.11

### Patch Changes

- Update necto hooks to version that no longer bundles react-dom CJS into ESM output

## 1.2.10

### Patch Changes

- Update necto dependencies to versions with @necto/types ESM fix

## 1.2.9

### Patch Changes

- Update necto dependencies to latest versions with ESM module fixes

## 1.2.8

### Patch Changes

- Update necto deps with ESM resolution fix

## 1.2.7

### Patch Changes

- Update necto deps with ARIA lazy-init fix

## 1.2.6

### Patch Changes

- Rebuild with latest necto lazy-init fixes

## 1.2.4

### Patch Changes

- Update necto deps to fix circular chunk initialization error

## 1.2.3

### Patch Changes

- Add exports field to package.json

## 1.2.1

### Patch Changes

- Update necto dependency versions

## 1.2.0

### Minor Changes

- 7939a4e: Added minor bump to all pakcages

### Patch Changes

- Updated dependencies [7939a4e]
  - @sprocketui-types/buttons@1.1.0

## 1.1.0

### Minor Changes

- Added new version

### Patch Changes

- bcc82f4: Added patch
- Updated to latest version of Necto

## 1.0.2

### Patch Changes

- 831bdcf: Added initial component versions
- Updated dependencies [831bdcf]
  - @sprocketui-types/button@1.0.1
