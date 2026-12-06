<div align="center">
  <a href="https://sprocketui.com">
    <img alt="Sprocket Logo" src="https://avatars.githubusercontent.com/u/206497492?s=100&v=4">
  <a>

  <h2>Sprocket UI React - Progress</h2>

  <p>Sprocket's standalone progress component for React based projects.</p>

  <a aria-label="Corinvo" href="https://corinvo.github.io">
    <img alt="Made by Corinvo" src="https://img.shields.io/badge/Made%20by-Corinvo-black.svg?style=for-the-badge&color=black">
  </a>
  <a href="https://www.npmjs.com/package/@sprocketui-react/progress">
    <img alt="NPM version" src="https://img.shields.io/npm/v/@sprocketui-react/progress.svg?style=for-the-badge">
  </a>
  <a aria-label="License" href="https://github.com/sprocketui/NodeKit/blob/main/LICENSE">
    <img alt="MIT License" src="https://img.shields.io/badge/License-MIT-97CA25.svg?style=for-the-badge">
  </a>
  <a aria-label="Coverage" href="https://codecov.io/gh/sprocket-ui/NodeKit">
    <img alt="Code coverage" src="https://img.shields.io/codecov/c/github/sprocket-ui/NodeKit/main?flag=sprocketui-react-progress&style=for-the-badge&logo=codecov&logoColor=white">
  </a>
  <img alt="React" src="https://img.shields.io/badge/-ReactJs-61DAFB?logo=react&logoColor=white&style=for-the-badge">
</div>

## Example

### Component

```tsx
import { Progress } from '@sprocketui-react/progress';

export function UploadProgress({ value }: { value: number }) {
  return (
    <Progress value={value} label="Uploading" className="progress">
      {({ percentage, valueText, isHung }) => (
        <>
          <div className="fill" style={{ width: `${percentage * 100}%` }} />
          <span>{isHung ? 'Still working...' : valueText}</span>
        </>
      )}
    </Progress>
  );
}
```

### Custom range and formatting

```tsx
import { Progress } from '@sprocketui-react/progress';

export function DownloadProgress({ downloaded }: { downloaded: number }) {
  return (
    <Progress
      value={downloaded}
      minValue={0}
      maxValue={250}
      formatOptions={{ style: 'unit', unit: 'megabyte' }}
      aria-label="Download"
    >
      {({ valueText }) => <span>{valueText} of 250 MB</span>}
    </Progress>
  );
}
```

`formatOptions` controls how the value is described. It accepts:

- a built-in format: `"percent"` (the default, "50%"), `"decimal"` ("50") or `"fraction"` ("5 of 10")
- `Intl.NumberFormat` options, formatted for the `locale` prop (default `"en-US"`)
- a ready-made `Intl.NumberFormat`

```tsx
<Progress value={3} maxValue={10} formatOptions="fraction" aria-label="Steps" />
```

### Indeterminate

```tsx
import { Progress } from '@sprocketui-react/progress';

export function Loading() {
  return <Progress isIndeterminate label="Loading" className="progress spinning" />;
}
```

### Hook

```tsx
import { useRef } from 'react';
import { useProgress } from '@sprocketui-react/progress';

export function CustomProgress({ value }: { value: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const { progressProps, labelProps, percentage, valueText } = useProgress(
    { value, label: 'Uploading' },
    ref
  );

  return (
    <div {...progressProps} ref={ref}>
      <span {...labelProps}>Uploading</span>
      <span>{valueText}</span>
      <div className="fill" style={{ width: `${percentage * 100}%` }} />
    </div>
  );
}
```

### Steps

`Steps` shows how far along a sequence of stages someone is. `value` is the
index of the current step, counted from 0; steps before it are complete.

```tsx
import { Steps } from '@sprocketui-react/progress';

const STEPS = ['Cart', 'Shipping', 'Payment', 'Review'];

export function Checkout({ step }: { step: number }) {
  return (
    <Steps value={step} aria-label="Checkout">
      {STEPS.map((title) => (
        <Steps.Item key={title}>
          <Steps.Indicator>{({ isComplete, step }) => (isComplete ? '✓' : step)}</Steps.Indicator>
          <Steps.Content>
            <Steps.Title>{title}</Steps.Title>
            <Steps.Description>Step details</Steps.Description>
          </Steps.Content>
          <Steps.Separator />
        </Steps.Item>
      ))}
    </Steps>
  );
}
```

Each direct child of `Steps` is one step; arrays and fragments are flattened
first. Every item and part carries `data-sprocket-state` (`complete`, `current`
or `upcoming`), and the current item has `aria-current="step"`:

```css
[data-sprocket-state='complete'] {
  color: green;
}
[data-sprocket-state='current'] {
  font-weight: 600;
}
```

Complete steps also carry a visually hidden "Completed" for screen readers.
Translate it with `completedLabel` on `Steps`, or pass an empty string to leave
it out.

### Styling

The root element exposes its state through data attributes:

```css
[role='progressbar'][data-indeterminate] .fill {
  animation: slide 1s linear infinite;
}

[role='progressbar'][data-hung] .fill {
  background: orange;
}

[role='progressbar'][data-complete] .fill {
  background: green;
}
```

The same states are listed in `data-sprocket-state` (`complete`, `indeterminate`, `hung`).
