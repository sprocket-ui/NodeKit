<div align="center">
  <a href="https://sprocketui.com">
    <img alt="Sprocket Logo" src="https://avatars.githubusercontent.com/u/206497492?s=100&v=4">
  <a>

  <h2>Sprocket UI React - Tabs</h2>

  <p>Sprocket's standalone tabs component for React based projects.</p>

  <a aria-label="Corinvo" href="https://corinvo.github.io">
    <img alt="Made by Corinvo" src="https://img.shields.io/badge/Made%20by-Corinvo-black.svg?style=for-the-badge&color=black">
  </a>
  <a href="https://www.npmjs.com/package/@sprocketui-react/tabs">
    <img alt="NPM version" src="https://img.shields.io/npm/v/@sprocketui-react/tabs.svg?style=for-the-badge">
  </a>
  <a aria-label="License" href="https://github.com/sprocketui/NodeKit/blob/main/LICENSE">
    <img alt="MIT License" src="https://img.shields.io/badge/License-MIT-97CA25.svg?style=for-the-badge">
  </a>
  <a aria-label="Coverage" href="https://codecov.io/gh/sprocket-ui/NodeKit">
    <img alt="Code coverage" src="https://img.shields.io/codecov/c/github/sprocket-ui/NodeKit/main?flag=sprocketui-react-tabs&style=for-the-badge&logo=codecov&logoColor=white">
  </a>
  <img alt="React" src="https://img.shields.io/badge/-ReactJs-61DAFB?logo=react&logoColor=white&style=for-the-badge">
</div>

## Example

### Component

```tsx
import { Tabs } from '@sprocketui-react/tabs';

export function Settings() {
  return (
    <Tabs defaultSelectedValue="account" onSelectionChange={(value) => console.log(value)}>
      <Tabs.List aria-label="Settings">
        <Tabs.Tab value="account">Account</Tabs.Tab>
        <Tabs.Tab value="billing">Billing</Tabs.Tab>
        <Tabs.Tab value="team" isDisabled>
          Team
        </Tabs.Tab>
        <Tabs.Indicator />
      </Tabs.List>

      <Tabs.Panels>
        <Tabs.Panel value="account">Account settings</Tabs.Panel>
        <Tabs.Panel value="billing">Billing settings</Tabs.Panel>
        <Tabs.Panel value="team">Team settings</Tabs.Panel>
      </Tabs.Panels>
    </Tabs>
  );
}
```

### Hooks

```tsx
import { useRef } from 'react';
import { useTab, useTabList, useTabPanel } from '@sprocketui-react/tabs';

import type { ReactNode } from 'react';

type TabsState = ReturnType<typeof useTabList>['state'];

function CustomTab({ value, state, children }: { value: string; state: TabsState; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const { tabProps, isSelected } = useTab({ value }, state, ref);

  return (
    <div {...tabProps} ref={ref} data-selected={isSelected}>
      {children}
    </div>
  );
}

function CustomPanel({ value, state, children }: { value: string; state: TabsState; children: ReactNode }) {
  const { tabPanelProps, isSelected } = useTabPanel({ value }, state);

  return isSelected ? <div {...tabPanelProps}>{children}</div> : null;
}

export function CustomTabs() {
  const ref = useRef<HTMLDivElement>(null);
  const { tabListProps, state } = useTabList(
    { defaultSelectedValue: 'one', 'aria-label': 'Custom tabs' },
    ref
  );

  return (
    <>
      <div {...tabListProps} ref={ref}>
        <CustomTab value="one" state={state}>
          One
        </CustomTab>
        <CustomTab value="two" state={state}>
          Two
        </CustomTab>
      </div>

      <CustomPanel value="one" state={state}>
        First panel
      </CustomPanel>
      <CustomPanel value="two" state={state}>
        Second panel
      </CustomPanel>
    </>
  );
}
```
