# @sprocketui-types/progress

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

## 1.1.0

### Minor Changes

- 7939a4e: Added minor bump to all pakcages
