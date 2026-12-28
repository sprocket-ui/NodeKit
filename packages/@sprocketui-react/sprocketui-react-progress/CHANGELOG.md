# @sprocketui-react/progress

## 2.0.1

### Patch Changes

- a821257: Updated `@necto-react/hooks` to 3.2.1, so presses, hovers and tooltips work on elements inside an iframe. Before, clicking a tab or button in an iframe did nothing, and a tooltip opened in an iframe could stay open after the pointer left.
- Updated dependencies [a821257]
  - @sprocketui-react/label@1.1.6

## 2.0.0

### Major Changes

- bf0d49b: `ProgressBar` is renamed to `Progress`, and the package gains `Steps`.

  Breaking changes:

  - `ProgressBar`, `useProgressBar` and `ProgressBarContext` are now `Progress`, `useProgress` and `ProgressContext`. In the types package, `ProgressBarOptions` is now `ProgressOptions`.

  Added:

  - `Steps`, with `Steps.Item`, `Steps.Indicator`, `Steps.Separator`, `Steps.Content`, `Steps.Title` and `Steps.Description`, and the `useSteps` and `useStepsItem` hooks, for showing progress through a sequence in either orientation. Completed steps are announced to screen readers through `completedLabel`.
  - `Progress` reports completion: a `complete` token in `data-sprocket-state`, a `data-complete` attribute, and `isComplete` in the hook's return and the render props.
  - `formatOptions` accepts `'percent'`, `'decimal'` or `'fraction'`, and a `locale` can be given.
  - The types package exports `StepsOptions`, `StepsStatus`, `StepsOrientation`, `ProgressFormats` and their value enums.

### Patch Changes

- Updated dependencies [bf0d49b]
- Updated dependencies [bf0d49b]
  - @sprocketui-react/label@1.1.5
  - @sprocketui-types/progress@2.0.0

## 1.1.5

### Patch Changes

- Internal refactor — removed the internal `shared` workspace package and distributed its two responsibilities to more appropriate homes:

  - `ANCHOR_ELEMENT_PROPS` (React-cased anchor attributes) now comes from `@necto/constants` as `ANCHOR.PROPS` — centralized with other web platform data, auto-updates with spec
  - `ALLOWED_EXTERNAL_PROPS` is now per-component — each hook owns its own scoped list (`useButton`, `useInput`, `useLabel`, `useProgressBar`). Labels no longer expose form-submission attrs, progress bars no longer expose `value`, etc. — each forwards only the attributes it semantically supports
  - `ALLOWED_INPUT_LABELABLE_PROPS` moved into `@sprocketui-react/input`'s own constants
  - `buildInternalIdentifier` helper replaced by a 1-line template: `` `__sprocket:=[${NAME.toLowerCase()}]` `` — no need for a utility to wrap one native method call
  - `ALLOWED_BUTTON_LABELABLE_PROPS` was unused and has been deleted

  Also migrated from `@necto-react/helpers` (deprecated, dissolved in `@necto-react/hooks@2.17.0`) to `@necto/dom`'s `filterDOMProps`, with the option rename `extraAllowedProps` → `additionalAllowedProps`.

  Generated class names and forwarded DOM props are byte-for-byte identical to the previous release — this is an internal cleanup with no public API change. No action required from consumers.

- Updated dependencies
  - @sprocketui-react/label@1.1.4

## 1.1.4

### Patch Changes

- Updated dependencies [616417e]
  - @sprocketui-react/label@1.1.3

## 1.1.3

### Patch Changes

- 8993760: Update necto dependencies to latest versions
- Updated dependencies [8993760]
  - @sprocketui-react/label@1.1.2

## 1.1.2

### Patch Changes

- 0f09991: Update all `@necto/*` and `@necto-react/*` dependencies to latest versions. Includes SSR compatibility fix from `@necto/dom@1.7.3` which guards all `document` and `window` references for server-side rendering environments.
- Updated dependencies [0f09991]
  - @sprocketui-react/label@1.1.1

## 1.1.1

### Patch Changes

- Replaced React useState with useLocalState from @necto-react/state

## 1.1.0

### Minor Changes

- 7939a4e: Added minor bump to all pakcages

### Patch Changes

- Updated dependencies [7939a4e]
  - @sprocketui-react/label@1.1.0
  - @sprocketui-types/progress@1.1.0
