<div align="center">
  <a href="https://sprocketui.com">
    <img alt="Sprocket Logo" src="https://avatars.githubusercontent.com/u/206497492?s=100&v=4">
  <a>

  <h2>Sprocket UI React - Input</h2>

  <p>Sprocket's standalone input component for React based projects.</p>

  <a aria-label="Corinvo" href="https://corinvo.github.io">
    <img alt="Made by Corinvo" src="https://img.shields.io/badge/Made%20by-Corinvo-black.svg?style=for-the-badge&color=black">
  </a>
  <a href="https://www.npmjs.com/package/@sprocketui-react/input">
    <img alt="NPM version" src="https://img.shields.io/npm/v/@sprocketui-react/input.svg?style=for-the-badge">
  </a>
  <a aria-label="License" href="https://github.com/sprocketui/NodeKit/blob/main/LICENSE">
    <img alt="MIT License" src="https://img.shields.io/badge/License-MIT-97CA25.svg?style=for-the-badge">
  </a>
  <a aria-label="Coverage" href="https://codecov.io/gh/sprocket-ui/NodeKit">
    <img alt="Code coverage" src="https://img.shields.io/codecov/c/github/sprocket-ui/NodeKit/main?flag=sprocketui-react-input&style=for-the-badge&logo=codecov&logoColor=white">
  </a>
  <img alt="React" src="https://img.shields.io/badge/-ReactJs-61DAFB?logo=react&logoColor=white&style=for-the-badge">
</div>

## Example

### Component

```tsx
import { useState } from 'react';
import { Input } from '@sprocketui-react/input';

export function EmailField() {
  const [email, setEmail] = useState('');

  return (
    <Input
      type="email"
      name="email"
      value={email}
      placeholder="you@example.com"
      onValueChange={setEmail}
      className={({ isFocused }) => (isFocused ? 'input focused' : 'input')}
    />
  );
}
```

### Hook

```tsx
import { useRef } from 'react';
import { useInput } from '@sprocketui-react/input';

export function CustomInput() {
  const ref = useRef<HTMLInputElement>(null);
  const { inputProps, isFocused, isInvalid } = useInput(
    { type: 'search', placeholder: 'Search', onValueChange: (value) => console.log(value) },
    ref
  );

  return <input {...inputProps} ref={ref} data-focused={isFocused} data-invalid={isInvalid} />;
}
```
