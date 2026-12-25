<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://uiloorg.github.io/kit/brand/uilo-kit-lockup-dark.svg" />
    <img src="https://uiloorg.github.io/kit/brand/uilo-kit-lockup.svg" alt="Uilo Kit" width="168" />
  </picture>
</p>

# UColorPicker Color picker

English | [简体中文](https://github.com/UiloOrg/kit-color-picker/blob/main/README.zh-CN.md)

Pick colors visually with a saturation panel, hue slider, hex input and presets.

- Category: Form
- Repository: [UiloOrg/kit-color-picker](https://github.com/UiloOrg/kit-color-picker)
- Documentation: [uiloorg.github.io/kit/components/color-picker](https://uiloorg.github.io/kit/components/color-picker)

## Install

```bash
pnpm add @uilo/kit-color-picker
```

## Usage

```ts
import { UColorPicker } from '@uilo/kit-color-picker';
```

## Examples

### Basic

```vue
<script setup lang="ts">
import { ref } from 'vue';

import { UColorPicker } from '@uilo/kit-color-picker';

const color = ref('#5e6ad2');
</script>

<template>
  <div class="demo">
    <UColorPicker v-model="color" label="Brand color" />
    <code>{{ color }}</code>
  </div>
</template>

<style scoped>
.demo {
  display: flex;
  align-items: center;
  gap: var(--uilo-space-3);
}

code {
  color: var(--uilo-color-text-secondary);
  font-family: var(--uilo-font-mono);
  font-size: var(--uilo-font-size-12);
}
</style>
```

### Inline panel

```vue
<script setup lang="ts">
import { ref } from 'vue';

import { UColorPicker } from '@uilo/kit-color-picker';

const color = ref('#0ea5e9');
</script>

<template>
  <UColorPicker v-model="color" inline label="Brand color" />
</template>
```

## API

### Props

| Prop             | Type                             | Default                                                                                    | Description                                             |
| ---------------- | -------------------------------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------- |
| `modelValue?`    | `string`                         | `—`                                                                                        | —                                                       |
| `defaultValue?`  | `string`                         | `'#5e6ad2'`                                                                                | —                                                       |
| `size?`          | `ColorPickerSize`                | `'md'`                                                                                     | —                                                       |
| `disabled?`      | `boolean`                        | `false`                                                                                    | —                                                       |
| `inline?`        | `boolean`                        | `false`                                                                                    | —                                                       |
| `showValue?`     | `boolean`                        | `true`                                                                                     | —                                                       |
| `presets?`       | `string[]`                       | `['#5e6ad2', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#64748b', '#0f172a']` | —                                                       |
| `label?`         | `string`                         | `''`                                                                                       | —                                                       |
| `placement?`     | `Placement`                      | `'bottom'`                                                                                 | —                                                       |
| `appendTo?`      | `OverlayTarget`                  | `—`                                                                                        | —                                                       |
| `mobileMode?`    | `'auto' \| 'popover' \| 'sheet'` | `—`                                                                                        | Mobile panel mode; `auto` follows the input capability. |
| `subComponents?` | `SubComponents`                  | `{}`                                                                                       | —                                                       |

### Events

| Event               | Payload           | Description |
| ------------------- | ----------------- | ----------- |
| `update:modelValue` | `[value: string]` | —           |
| `change`            | `[value: string]` | —           |

### Exposed API

| Method          | Type                                           | Description |
| --------------- | ---------------------------------------------- | ----------- |
| `open`          | `() => void`                                   | —           |
| `close`         | `() => void`                                   | —           |
| `subComponents` | `{ popover: ComponentPublicInstance \| null }` | —           |

### Type definitions

#### `ColorPickerSize`

Color picker size.

```ts
'sm' | 'md' | 'lg';
```

#### `Placement`

Legacy side type kept for compatibility.

```ts
AnchorSide;
```

#### `OverlayTarget`

Overlay target: element, selector, or null for the default overlay container.

```ts
HTMLElement | string | null | undefined;
```

#### `SubComponents`

Internal component configuration.

| Field      | Type                     | Default | Description       |
| ---------- | ------------------------ | ------- | ----------------- |
| `popover?` | `ColorPickerPopoverPart` | `—`     | Internal popover. |
| `drawer?`  | `ColorPickerDrawerPart`  | `—`     | Internal drawer.  |

#### `AnchorSide`

Side of the floating layer relative to its trigger.

```ts
'top' | 'bottom' | 'left' | 'right';
```

#### `ColorPickerPopoverPart`

Internal popover configuration.

| Field     | Type                          | Default | Description     |
| --------- | ----------------------------- | ------- | --------------- |
| `props?`  | `Partial<PopoverProps>`       | `—`     | Popover props.  |
| `events?` | `EventHandlers<PopoverEmits>` | `—`     | Popover events. |

#### `ColorPickerDrawerPart`

Internal drawer configuration.

| Field     | Type                         | Default | Description |
| --------- | ---------------------------- | ------- | ----------- |
| `props?`  | `Partial<MobileDrawerProps>` | `—`     | —           |
| `events?` | `EventHandlers<DrawerEmits>` | `—`     | —           |

#### `EventHandlers`

```ts
{
  [K in keyof E]?: (...args: E[K] extends unknown[] ? E[K] : never) => void;
}
```
