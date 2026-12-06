<div align="center">
  <a href="https://sprocketui.com">
    <img alt="Sprocket Logo" src="https://avatars.githubusercontent.com/u/206497492?s=100&v=4">
  <a>

  <h2>Sprocket UI React - Tooltip</h2>

  <p>Sprocket's standalone tooltip component for React based projects.</p>

  <a aria-label="Corinvo" href="https://corinvo.github.io">
    <img alt="Made by Corinvo" src="https://img.shields.io/badge/Made%20by-Corinvo-black.svg?style=for-the-badge&color=black">
  </a>
  <a href="https://www.npmjs.com/package/@sprocketui-react/tooltip">
    <img alt="NPM version" src="https://img.shields.io/npm/v/@sprocketui-react/tooltip.svg?style=for-the-badge">
  </a>
  <a aria-label="License" href="https://github.com/sprocketui/NodeKit/blob/main/LICENSE">
    <img alt="MIT License" src="https://img.shields.io/badge/License-MIT-97CA25.svg?style=for-the-badge">
  </a>
  <a aria-label="Coverage" href="https://codecov.io/gh/sprocket-ui/NodeKit">
    <img alt="Code coverage" src="https://img.shields.io/codecov/c/github/sprocket-ui/NodeKit/main?flag=sprocketui-react-tooltip&style=for-the-badge&logo=codecov&logoColor=white">
  </a>
  <img alt="React" src="https://img.shields.io/badge/-ReactJs-61DAFB?logo=react&logoColor=white&style=for-the-badge">
</div>

## Example

### Component

```tsx
import { Tooltip } from '@sprocketui-react/tooltip';

export function SaveButton() {
  return (
    <Tooltip delay={200} closeDelay={100}>
      <Tooltip.Trigger>
        <button type="button">Save</button>
      </Tooltip.Trigger>

      <Tooltip.Content placement="top" offset={8}>
        Saves your changes
        <Tooltip.Arrow />
      </Tooltip.Content>
    </Tooltip>
  );
}
```

### Hooks

```tsx
import { useRef } from 'react';
import { useTooltipTrigger } from '@sprocketui-react/tooltip';

export function CustomTooltip() {
  const ref = useRef<HTMLButtonElement>(null);
  const options = { delay: 200, closeDelay: 100 };

  const { triggerProps, tooltipProps, isOpen } = useTooltipTrigger(options, ref);

  return (
    <>
      <button type="button" {...triggerProps} ref={ref}>
        Save
      </button>

      {isOpen && <span {...tooltipProps}>Saves your changes</span>}
    </>
  );
}
```
