<div align="center">
  <a href="https://sprocketui.com">
    <img alt="Sprocket Logo" src="https://avatars.githubusercontent.com/u/206497492?s=100&v=4">
  <a>

  <h2>Sprocket UI React - Label</h2>

  <p>Sprocket's standalone label component for React based projects.</p>

  <a aria-label="Corinvo" href="https://corinvo.github.io">
    <img alt="Made by Corinvo" src="https://img.shields.io/badge/Made%20by-Corinvo-black.svg?style=for-the-badge&color=black">
  </a>
  <a href="https://www.npmjs.com/package/@sprocketui-react/label">
    <img alt="NPM version" src="https://img.shields.io/npm/v/@sprocketui-react/label.svg?style=for-the-badge">
  </a>
  <a aria-label="License" href="https://github.com/sprocketui/NodeKit/blob/main/LICENSE">
    <img alt="MIT License" src="https://img.shields.io/badge/License-MIT-97CA25.svg?style=for-the-badge">
  </a>
  <a aria-label="Coverage" href="https://codecov.io/gh/sprocket-ui/NodeKit">
    <img alt="Code coverage" src="https://img.shields.io/codecov/c/github/sprocket-ui/NodeKit/main?flag=sprocketui-react-label&style=for-the-badge&logo=codecov&logoColor=white">
  </a>
  <img alt="React" src="https://img.shields.io/badge/-ReactJs-61DAFB?logo=react&logoColor=white&style=for-the-badge">
</div>

## Example

### Component

```tsx
import { Label } from '@sprocketui-react/label';

export function NameField() {
  return (
    <>
      <Label htmlFor="name">Name</Label>
      <input id="name" type="text" />
    </>
  );
}
```

### Hook

```tsx
import { useRef } from 'react';
import { useLabel } from '@sprocketui-react/label';

export function CustomField() {
  const ref = useRef<HTMLLabelElement>(null);
  const { labelProps, fieldProps } = useLabel({ htmlFor: 'email' }, ref);

  return (
    <>
      <label {...labelProps} ref={ref}>
        Email
      </label>
      <input id="email" type="email" {...fieldProps} />
    </>
  );
}
```
