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
  <img alt="React" src="https://img.shields.io/badge/-ReactJs-61DAFB?logo=react&logoColor=white&style=for-the-badge">
</div>

## Example

### Component

```tsx
import { ProgressBar } from '@sprocketui-react/progress';

export function UploadProgress({ value }: { value: number }) {
  return (
    <ProgressBar value={value} label="Uploading" className="progress">
      {({ percentage, valueText, isHung }) => (
        <>
          <div className="fill" style={{ width: `${percentage * 100}%` }} />
          <span>{isHung ? 'Still working...' : valueText}</span>
        </>
      )}
    </ProgressBar>
  );
}
```

### Custom range and formatting

```tsx
import { ProgressBar } from '@sprocketui-react/progress';

const files = new Intl.NumberFormat('en-US', { style: 'unit', unit: 'megabyte' });

export function DownloadProgress({ downloaded }: { downloaded: number }) {
  return (
    <ProgressBar
      value={downloaded}
      minValue={0}
      maxValue={250}
      formatOptions={files}
      aria-label="Download"
    >
      {({ valueText }) => <span>{valueText} of 250 MB</span>}
    </ProgressBar>
  );
}
```

### Indeterminate

```tsx
import { ProgressBar } from '@sprocketui-react/progress';

export function Loading() {
  return <ProgressBar isIndeterminate label="Loading" className="progress spinning" />;
}
```

### Hook

```tsx
import { useRef } from 'react';
import { useProgressBar } from '@sprocketui-react/progress';

export function CustomProgress({ value }: { value: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const { progressBarProps, labelProps, percentage, valueText } = useProgressBar(
    { value, label: 'Uploading' },
    ref
  );

  return (
    <div {...progressBarProps} ref={ref}>
      <span {...labelProps}>Uploading</span>
      <span>{valueText}</span>
      <div className="fill" style={{ width: `${percentage * 100}%` }} />
    </div>
  );
}
```

### Styling

The root element exposes its state through data attributes:

```css
[role='progressbar'][data-indeterminate] .fill {
  animation: slide 1s linear infinite;
}

[role='progressbar'][data-hung] .fill {
  background: orange;
}
```
