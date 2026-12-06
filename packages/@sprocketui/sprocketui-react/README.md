<div align="center">
  <a href="https://sprocketui.com">
    <img alt="Sprocket Logo" src="https://avatars.githubusercontent.com/u/206497492?s=100&v=4">
  <a>

<h2>Sprocket UI - React</h2>

  <p>Sprocket's collection of React primitives in a single, easy to install package.</p>

  <a aria-label="Corinvo" href="https://corinvo.github.io">
    <img alt="Made by Corinvo" src="https://img.shields.io/badge/Made%20by-Corinvo-black.svg?style=for-the-badge&color=black">
  </a>
  <a href="https://www.npmjs.com/package/@sprocketui/react">
    <img alt="NPM version" src="https://img.shields.io/npm/v/@sprocketui/react.svg?style=for-the-badge">
  </a>
  <a aria-label="License" href="https://github.com/sprocketui/NodeKit/blob/main/LICENSE">
    <img alt="MIT License" src="https://img.shields.io/badge/License-MIT-97CA25.svg?style=for-the-badge">
  </a>
  <a aria-label="Coverage" href="https://codecov.io/gh/sprocket-ui/NodeKit">
    <img alt="Code coverage" src="https://img.shields.io/codecov/c/github/sprocket-ui/NodeKit/main?style=for-the-badge&logo=codecov&logoColor=white">
  </a>
  <img alt="React" src="https://img.shields.io/badge/-ReactJs-61DAFB?logo=react&logoColor=white&style=for-the-badge">
</div>

## Example

```tsx
import { useState } from 'react';
import { Button, Input, Label, Tabs, Tooltip } from '@sprocketui/react';

export function Profile() {
  const [name, setName] = useState('');

  return (
    <Tabs defaultSelectedValue="profile">
      <Tabs.List aria-label="Account">
        <Tabs.Tab value="profile">Profile</Tabs.Tab>
        <Tabs.Tab value="security">Security</Tabs.Tab>
      </Tabs.List>

      <Tabs.Panels>
        <Tabs.Panel value="profile">
          <Label htmlFor="name">Name</Label>
          <Input id="name" value={name} onValueChange={setName} />

          <Tooltip>
            <Tooltip.Trigger>
              <Button onPress={() => console.log(name)}>Save</Button>
            </Tooltip.Trigger>
            <Tooltip.Content>Saves your profile</Tooltip.Content>
          </Tooltip>
        </Tabs.Panel>

        <Tabs.Panel value="security">Security settings</Tabs.Panel>
      </Tabs.Panels>
    </Tabs>
  );
}
```
