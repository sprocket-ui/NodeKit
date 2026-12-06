<div align="center">
  <a href="https://sprocketui.com">
    <img alt="Sprocket Logo" src="https://avatars.githubusercontent.com/u/206497492?s=100&v=4">
  <a>

  <h2>Sprocket UI React - Button</h2>

  <p>Sprocket's standalone button component for React based projects.</p>

  <a aria-label="Corinvo" href="https://corinvo.github.io">
    <img alt="Made by Corinvo" src="https://img.shields.io/badge/Made%20by-Corinvo-black.svg?style=for-the-badge&color=black">
  </a>
  <a href="https://www.npmjs.com/package/@sprocketui-react/button">
    <img alt="NPM version" src="https://img.shields.io/npm/v/@sprocketui-react/button.svg?style=for-the-badge">
  </a>
  <a aria-label="License" href="https://github.com/sprocketui/NodeKit/blob/main/LICENSE">
    <img alt="MIT License" src="https://img.shields.io/badge/License-MIT-97CA25.svg?style=for-the-badge">
  </a>
  <a aria-label="Coverage" href="https://codecov.io/gh/sprocket-ui/NodeKit">
    <img alt="Code coverage" src="https://img.shields.io/codecov/c/github/sprocket-ui/NodeKit/main?flag=sprocketui-react-buttons&style=for-the-badge&logo=codecov&logoColor=white">
  </a>
  <img alt="React" src="https://img.shields.io/badge/-ReactJs-61DAFB?logo=react&logoColor=white&style=for-the-badge">
</div>

## Example

### Component

```tsx
import { Button, ToggleButton } from '@sprocketui-react/button';

export function Toolbar() {
  return (
    <>
      <Button onPress={() => console.log('Saved')}>Save</Button>

      <Button as="a" href="/docs">
        Read the docs
      </Button>

      <Button
        isDisabled
        className={({ isPressed }) => (isPressed ? 'button pressed' : 'button')}
      >
        Disabled
      </Button>

      <ToggleButton defaultSelected onChange={(isSelected) => console.log(isSelected)}>
        Bold
      </ToggleButton>
    </>
  );
}
```

### Hook

```tsx
import { useRef } from 'react';
import { useButton } from '@sprocketui-react/button';

export function CustomButton() {
  const ref = useRef<HTMLButtonElement>(null!);
  const { buttonProps, isPressed, isHovered } = useButton(
    { onPress: () => console.log('Pressed') },
    ref
  );

  return (
    <button {...buttonProps} ref={ref} data-pressed={isPressed} data-hovered={isHovered}>
      Press me
    </button>
  );
}
```
