<div align="center">
  <a href="https://sprocketui.com">
    <img alt="Sprocket Logo" src="https://avatars.githubusercontent.com/u/206497492?s=100&v=4">
  <a>

  <h2>Sprocket UI React - Checkbox</h2>

  <p>Sprocket's standalone checkbox component for React based projects.</p>

  <a aria-label="Corinvo" href="https://corinvo.github.io">
    <img alt="Made by Corinvo" src="https://img.shields.io/badge/Made%20by-Corinvo-black.svg?style=for-the-badge&color=black">
  </a>
  <a href="https://www.npmjs.com/package/@sprocketui-react/checkbox">
    <img alt="NPM version" src="https://img.shields.io/npm/v/@sprocketui-react/checkbox.svg?style=for-the-badge">
  </a>
  <a aria-label="License" href="https://github.com/sprocketui/NodeKit/blob/main/LICENSE">
    <img alt="MIT License" src="https://img.shields.io/badge/License-MIT-97CA25.svg?style=for-the-badge">
  </a>
  <a aria-label="Coverage" href="https://codecov.io/gh/sprocket-ui/NodeKit">
    <img alt="Code coverage" src="https://img.shields.io/codecov/c/github/sprocket-ui/NodeKit/main?flag=sprocketui-react-checkbox&style=for-the-badge&logo=codecov&logoColor=white">
  </a>
  <img alt="React" src="https://img.shields.io/badge/-ReactJs-61DAFB?logo=react&logoColor=white&style=for-the-badge">
</div>

## Example

### Component

```tsx
import { Checkbox, CheckboxGroup } from '@sprocketui-react/checkbox';

export function Preferences() {
  return (
    <>
      <Checkbox defaultSelected onChange={(isSelected) => console.log(isSelected)}>
        <Checkbox.Indicator>✓</Checkbox.Indicator>
        Accept the terms
      </Checkbox>

      <Checkbox
        isIndeterminate
        className={({ isSelected }) => (isSelected ? 'checkbox selected' : 'checkbox')}
      >
        Select all
      </Checkbox>

      <CheckboxGroup
        name="topics"
        aria-label="Topics"
        defaultValue={['news']}
        onChange={(value) => console.log(value)}
      >
        <Checkbox value="news">News</Checkbox>
        <Checkbox value="releases">Releases</Checkbox>
        <Checkbox value="events" isDisabled>
          Events
        </Checkbox>
      </CheckboxGroup>
    </>
  );
}
```

### Hook

```tsx
import { useRef } from 'react';
import { useCheckbox } from '@sprocketui-react/checkbox';

export function CustomCheckbox() {
  const ref = useRef<HTMLInputElement>(null);
  const { labelProps, inputProps, isSelected, isFocusVisible } = useCheckbox(
    { onChange: (isSelected) => console.log(isSelected) },
    ref
  );

  return (
    <label {...labelProps} data-selected={isSelected} data-focus-visible={isFocusVisible}>
      <input {...inputProps} ref={ref} />
      Subscribe
    </label>
  );
}
```

### Validation message

The browser points its validation message ("Please check this box") at the
checkbox's box. That is the first element inside the checkbox; when the box
comes later, mark it:

```tsx
<Checkbox isRequired>
  Accept the terms
  <span data-sprocket-checkbox-control className="box" />
</Checkbox>
```
